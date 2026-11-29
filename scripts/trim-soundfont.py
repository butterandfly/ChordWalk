#!/usr/bin/env python3
"""Subset a SoundFont 2 (SF2 v2.01) file to selected bank:preset pairs."""

from __future__ import annotations

import argparse
import struct
from pathlib import Path

PHDR_FMT = '<20sHHHIII'
PBAG_FMT = '<HH'
PMOD_FMT = '<HHhHH'
PGEN_FMT = '<HH'
INST_FMT = '<20sH'
IBAG_FMT = '<HH'
IMOD_FMT = '<HHhHH'
IGEN_FMT = '<HH'
SHDR_FMT = '<20sIIIIIBbHH'

GEN_INSTRUMENT = 41
GEN_SAMPLE_ID = 53
SAMPLE_PAD_FRAMES = 46


def unpack_records(data: bytes, fmt: str) -> list[tuple]:
    size = struct.calcsize(fmt)
    if len(data) % size != 0:
        raise ValueError(f'Corrupt chunk size {len(data)} not divisible by {size}')
    return [struct.unpack_from(fmt, data, offset) for offset in range(0, len(data), size)]


def pack_records(records: list[tuple], fmt: str) -> bytes:
    return b''.join(struct.pack(fmt, *rec) for rec in records)


def iter_riff_chunks(buf: bytes, start: int, end: int):
    pos = start
    while pos + 8 <= end:
        cid = buf[pos : pos + 4].decode('ascii', errors='replace')
        csize = struct.unpack_from('<I', buf, pos + 4)[0]
        data_start = pos + 8
        data_end = data_start + csize
        if data_end > end:
            raise ValueError(f'Chunk {cid} overflows container ({data_end} > {end})')
        yield cid, buf[data_start:data_end]
        pos = data_end + (csize % 2)


def make_chunk(cid: str, payload: bytes) -> bytes:
    header = cid.encode('ascii') + struct.pack('<I', len(payload))
    pad = b'\x00' if len(payload) % 2 else b''
    return header + payload + pad


def make_list(list_type: str, chunks: list[bytes]) -> bytes:
    body = list_type.encode('ascii') + b''.join(chunks)
    return make_chunk('LIST', body)


def zstr(text: str) -> bytes:
    raw = text.encode('ascii', errors='replace') + b'\x00'
    if len(raw) % 2:
        raw += b'\x00'
    return raw


def clean_name(raw: bytes) -> str:
    return raw.split(b'\x00', 1)[0].decode('latin1', errors='replace').strip()


def parse_sf2(sf2_bytes: bytes):
    if len(sf2_bytes) < 12 or sf2_bytes[0:4] != b'RIFF' or sf2_bytes[8:12] != b'sfbk':
        raise ValueError('Not a valid RIFF/sfbk SoundFont 2 file')

    riff_size = struct.unpack_from('<I', sf2_bytes, 4)[0]
    riff_end = min(len(sf2_bytes), 8 + riff_size)

    smpl_data: bytes | None = None
    pdta_chunks: dict[str, bytes] = {}

    for cid, payload in iter_riff_chunks(sf2_bytes, 12, riff_end):
        if cid != 'LIST' or len(payload) < 4:
            continue
        list_type = payload[0:4].decode('ascii', errors='replace')
        if list_type == 'sdta':
            for sub_id, sub_data in iter_riff_chunks(payload, 4, len(payload)):
                if sub_id == 'smpl':
                    smpl_data = sub_data
        elif list_type == 'pdta':
            for sub_id, sub_data in iter_riff_chunks(payload, 4, len(payload)):
                pdta_chunks[sub_id] = sub_data

    if smpl_data is None:
        raise ValueError('Missing sdta/smpl chunk')

    required = ['phdr', 'pbag', 'pmod', 'pgen', 'inst', 'ibag', 'imod', 'igen', 'shdr']
    for name in required:
        if name not in pdta_chunks:
            raise ValueError(f'Missing pdta/{name} chunk')

    return {
        'smpl': smpl_data,
        'phdr': unpack_records(pdta_chunks['phdr'], PHDR_FMT),
        'pbag': unpack_records(pdta_chunks['pbag'], PBAG_FMT),
        'pmod': unpack_records(pdta_chunks['pmod'], PMOD_FMT),
        'pgen': unpack_records(pdta_chunks['pgen'], PGEN_FMT),
        'inst': unpack_records(pdta_chunks['inst'], INST_FMT),
        'ibag': unpack_records(pdta_chunks['ibag'], IBAG_FMT),
        'imod': unpack_records(pdta_chunks['imod'], IMOD_FMT),
        'igen': unpack_records(pdta_chunks['igen'], IGEN_FMT),
        'shdr': unpack_records(pdta_chunks['shdr'], SHDR_FMT),
    }


def subset_sf2(
    src_path: Path,
    dst_path: Path,
    targets: list[tuple[int, int]],
    bank_name: str,
    copyright_str: str,
) -> None:
    sf = parse_sf2(src_path.read_bytes())

    phdrs = sf['phdr']
    pbags = sf['pbag']
    pmods = sf['pmod']
    pgens = sf['pgen']
    insts = sf['inst']
    ibags = sf['ibag']
    imods = sf['imod']
    igens = sf['igen']
    shdrs = sf['shdr']
    old_smpl: bytes = sf['smpl']

    real_presets = phdrs[:-1]
    real_insts = insts[:-1]
    real_shdrs = shdrs[:-1]

    target_set = set(targets)
    found_pairs: set[tuple[int, int]] = set()
    kept_preset_indices: list[int] = []

    for idx, rec in enumerate(real_presets):
        _, wPreset, wBank, _, _, _, _ = rec
        if (wBank, wPreset) in target_set:
            kept_preset_indices.append(idx)
            found_pairs.add((wBank, wPreset))

    for bank, preset in targets:
        if (bank, preset) not in found_pairs:
            print(f'WARNING: Requested preset {bank}:{preset} not found in source SoundFont')

    if not kept_preset_indices:
        raise RuntimeError('No matching presets found; aborting')

    # Collect referenced instruments from kept preset bags
    kept_inst_set: set[int] = set()
    for p_idx in kept_preset_indices:
        bag_start = phdrs[p_idx][3]
        bag_end = phdrs[p_idx + 1][3]
        for b_idx in range(bag_start, bag_end):
            gen_start = pbags[b_idx][0]
            gen_end = pbags[b_idx + 1][0]
            for g_idx in range(gen_start, gen_end):
                oper, amount = pgens[g_idx]
                if oper == GEN_INSTRUMENT and amount < len(real_insts):
                    kept_inst_set.add(amount)

    kept_inst_indices = sorted(kept_inst_set)
    inst_remap = {old_idx: new_idx for new_idx, old_idx in enumerate(kept_inst_indices)}

    # Collect referenced samples from kept instrument bags
    kept_sample_set: set[int] = set()
    for i_idx in kept_inst_indices:
        bag_start = insts[i_idx][1]
        bag_end = insts[i_idx + 1][1]
        for b_idx in range(bag_start, bag_end):
            gen_start = ibags[b_idx][0]
            gen_end = ibags[b_idx + 1][0]
            for g_idx in range(gen_start, gen_end):
                oper, amount = igens[g_idx]
                if oper == GEN_SAMPLE_ID and amount < len(real_shdrs):
                    kept_sample_set.add(amount)

    # Stereo/linked sample closure
    changed = True
    while changed:
        changed = False
        for s_idx in list(kept_sample_set):
            sample_link = real_shdrs[s_idx][8]
            sample_type = real_shdrs[s_idx][9]
            if (sample_type & 0x0E) != 0 and sample_link < len(real_shdrs):
                if sample_link not in kept_sample_set:
                    kept_sample_set.add(sample_link)
                    changed = True

    kept_sample_indices = sorted(kept_sample_set)
    sample_remap = {old_idx: new_idx for new_idx, old_idx in enumerate(kept_sample_indices)}

    # Rebuild smpl + shdr
    new_smpl_chunks: list[bytes] = []
    new_smpl_frames = 0
    new_shdrs: list[tuple] = []
    pad_bytes = b'\x00' * (SAMPLE_PAD_FRAMES * 2)

    for old_s_idx in kept_sample_indices:
        (
            name_b,
            dwStart,
            dwEnd,
            dwStartloop,
            dwEndloop,
            dwSampleRate,
            byOriginalKey,
            chCorrection,
            wSampleLink,
            sfSampleType,
        ) = real_shdrs[old_s_idx]

        byte_start = dwStart * 2
        byte_end = dwEnd * 2
        if byte_end > len(old_smpl) or byte_end < byte_start:
            raise ValueError(f'Sample {old_s_idx} bounds [{dwStart}, {dwEnd}] exceed smpl length')

        sample_bytes = old_smpl[byte_start:byte_end]
        frame_count = len(sample_bytes) // 2

        new_start = new_smpl_frames
        new_end = new_start + frame_count

        if dwStart <= dwStartloop <= dwEnd and dwStart <= dwEndloop <= dwEnd:
            new_start_loop = new_start + (dwStartloop - dwStart)
            new_end_loop = new_start + (dwEndloop - dwStart)
        else:
            new_start_loop = new_start
            new_end_loop = new_start

        if (sfSampleType & 0x0E) != 0 and wSampleLink in sample_remap:
            new_link = sample_remap[wSampleLink]
        else:
            new_link = 0

        new_shdrs.append(
            (
                name_b,
                new_start,
                new_end,
                new_start_loop,
                new_end_loop,
                dwSampleRate,
                byOriginalKey,
                chCorrection,
                new_link,
                sfSampleType,
            )
        )
        new_smpl_chunks.append(sample_bytes)
        new_smpl_chunks.append(pad_bytes)
        new_smpl_frames = new_end + SAMPLE_PAD_FRAMES

    new_shdrs.append((b'EOS'.ljust(20, b'\x00'), 0, 0, 0, 0, 0, 0, 0, 0, 0))
    new_smpl = b''.join(new_smpl_chunks)

    # Rebuild phdr, pbag, pmod, pgen
    new_phdrs: list[tuple] = []
    new_pbags: list[tuple] = []
    new_pmods: list[tuple] = []
    new_pgens: list[tuple] = []

    preset_summary: list[tuple[int, int, str, int]] = []
    for p_idx in kept_preset_indices:
        name_b, wPreset, wBank, bag_start, dwLibrary, dwGenre, dwMorphology = phdrs[p_idx]
        bag_end = phdrs[p_idx + 1][3]
        new_pbag_start = len(new_pbags)
        preset_inst_count = 0

        for b_idx in range(bag_start, bag_end):
            gen_start, mod_start = pbags[b_idx]
            gen_end, mod_end = pbags[b_idx + 1]
            new_pbags.append((len(new_pgens), len(new_pmods)))

            for m_idx in range(mod_start, mod_end):
                new_pmods.append(pmods[m_idx])

            for g_idx in range(gen_start, gen_end):
                oper, amount = pgens[g_idx]
                if oper == GEN_INSTRUMENT:
                    amount = inst_remap[amount]
                    preset_inst_count += 1
                new_pgens.append((oper, amount))

        new_phdrs.append(
            (name_b, wPreset, wBank, new_pbag_start, dwLibrary, dwGenre, dwMorphology)
        )
        preset_summary.append((wBank, wPreset, clean_name(name_b), preset_inst_count))

    new_phdrs.append((b'EOP'.ljust(20, b'\x00'), 0, 0, len(new_pbags), 0, 0, 0))
    new_pbags.append((len(new_pgens), len(new_pmods)))
    new_pmods.append((0, 0, 0, 0, 0))
    new_pgens.append((0, 0))

    # Rebuild inst, ibag, imod, igen
    new_insts: list[tuple] = []
    new_ibags: list[tuple] = []
    new_imods: list[tuple] = []
    new_igens: list[tuple] = []

    for i_idx in kept_inst_indices:
        name_b, bag_start = insts[i_idx]
        bag_end = insts[i_idx + 1][1]
        new_ibag_start = len(new_ibags)

        for b_idx in range(bag_start, bag_end):
            gen_start, mod_start = ibags[b_idx]
            gen_end, mod_end = ibags[b_idx + 1]
            new_ibags.append((len(new_igens), len(new_imods)))

            for m_idx in range(mod_start, mod_end):
                new_imods.append(imods[m_idx])

            for g_idx in range(gen_start, gen_end):
                oper, amount = igens[g_idx]
                if oper == GEN_SAMPLE_ID:
                    amount = sample_remap[amount]
                new_igens.append((oper, amount))

        new_insts.append((name_b, new_ibag_start))

    new_insts.append((b'EOI'.ljust(20, b'\x00'), len(new_ibags)))
    new_ibags.append((len(new_igens), len(new_imods)))
    new_imods.append((0, 0, 0, 0, 0))
    new_igens.append((0, 0))

    info_list = make_list(
        'INFO',
        [
            make_chunk('ifil', struct.pack('<HH', 2, 1)),
            make_chunk('isng', zstr('EMU8000')),
            make_chunk('INAM', zstr(bank_name)),
            make_chunk('ISFT', zstr('ChordWalk trim-soundfont.py')),
            make_chunk('ICOP', zstr(copyright_str)),
        ],
    )

    sdta_list = make_list('sdta', [make_chunk('smpl', new_smpl)])

    pdta_list = make_list(
        'pdta',
        [
            make_chunk('phdr', pack_records(new_phdrs, PHDR_FMT)),
            make_chunk('pbag', pack_records(new_pbags, PBAG_FMT)),
            make_chunk('pmod', pack_records(new_pmods, PMOD_FMT)),
            make_chunk('pgen', pack_records(new_pgens, PGEN_FMT)),
            make_chunk('inst', pack_records(new_insts, INST_FMT)),
            make_chunk('ibag', pack_records(new_ibags, IBAG_FMT)),
            make_chunk('imod', pack_records(new_imods, IMOD_FMT)),
            make_chunk('igen', pack_records(new_igens, IGEN_FMT)),
            make_chunk('shdr', pack_records(new_shdrs, SHDR_FMT)),
        ],
    )

    body = b'sfbk' + info_list + sdta_list + pdta_list
    out_bytes = b'RIFF' + struct.pack('<I', len(body)) + body

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    dst_path.write_bytes(out_bytes)

    print(f'Wrote {dst_path} ({len(out_bytes) / (1024 * 1024):.2f} MB)')
    print(f'Presets ({len(preset_summary)}):')
    for bank, preset, name, inst_count in preset_summary:
        print(f'  {bank:3d}:{preset:<3d} {name} (zones={inst_count})')
    print(
        f'Instruments: {len(kept_inst_indices)}, Samples: {len(kept_sample_indices)}, '
        f'smpl bytes: {len(new_smpl) / (1024 * 1024):.2f} MB'
    )


def parse_preset_spec(spec: str) -> tuple[int, int]:
    bank_s, prog_s = spec.split(':', 1)
    return int(bank_s), int(prog_s)


def main() -> None:
    parser = argparse.ArgumentParser(description='Subset an SF2 file to specific bank:preset pairs.')
    parser.add_argument('src', type=Path, help='Source .sf2 file')
    parser.add_argument('dst', type=Path, help='Destination .sf2 file')
    parser.add_argument(
        '--presets',
        nargs='+',
        required=True,
        help='List of bank:program pairs, e.g. 0:0 0:25 0:33 128:0',
    )
    parser.add_argument('--name', default='ChordWalk Band', help='INAM bank name')
    parser.add_argument(
        '--copyright',
        default='Subset generated for ChordWalk',
        help='ICOP metadata string',
    )
    args = parser.parse_args()
    targets = [parse_preset_spec(p) for p in args.presets]
    subset_sf2(args.src, args.dst, targets, args.name, args.copyright)


if __name__ == '__main__':
    main()
