#!/usr/bin/env python3
"""
3D Pixar-style character & keyframe generator for Ca 16 V5 ("Con thấy thế nào?")
using the official google-genai SDK (`gemini-nano-banana-2.1`).
Reads GEMINI_API_KEY and GEMINI_IMAGE_MODEL from repo root `.env`.
"""

import argparse
import io
import os
import sys
from pathlib import Path
from PIL import Image
from google import genai
from google.genai import types

REPO_ROOT = Path(__file__).resolve().parents[6]
CA16_DIR = REPO_ROOT / "output" / "pdf" / "ca-16" / "v5"
REF_DIR = CA16_DIR / "assets" / "characters-3d"
KF_DIR = CA16_DIR / "assets" / "keyframes-3d"
STYLE_REFS = [
    Path(
        "C:/Users/Trung/.gemini/antigravity/brain/7ebd53f9-3205-4b07-b4de-0bf638b3efcf/.user_uploaded/media_1796629139230_dc7f082b.jpg"
    ),
    Path(
        "C:/Users/Trung/.gemini/antigravity/brain/7ebd53f9-3205-4b07-b4de-0bf638b3efcf/.user_uploaded/media_1796629139956_2e3b17f8.png"
    ),
]


def load_env(env_path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not env_path.exists():
        return values
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        values[k.strip()] = v.strip()
    return values


def make_client() -> tuple[genai.Client, str]:
    env = load_env(REPO_ROOT / ".env")
    key = env.get("GEMINI_API_KEY") or os.environ.get("GEMINI_API_KEY", "")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is missing in .env")
    model = env.get("GEMINI_IMAGE_MODEL", "gemini-nano-banana-2.1")
    return genai.Client(api_key=key), model


def generate_image(
    client: genai.Client,
    model: str,
    prompt: str,
    ref_paths: list[Path],
    out_path: Path,
    aspect_ratio: str = "16:9",
    target_size: tuple[int, int] | None = None,
) -> Path:
    contents: list[object] = []
    for rp in ref_paths:
        if rp.exists():
            contents.append(Image.open(rp))
    contents.append(prompt)

    response = client.models.generate_content(
        model=model,
        contents=contents,
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio=aspect_ratio),
        ),
    )

    img_bytes = None
    for part in response.candidates[0].content.parts:
        if part.inline_data and part.inline_data.data:
            img_bytes = part.inline_data.data
            break

    if not img_bytes:
        raise RuntimeError(f"No image returned for {out_path.name}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    if target_size:
        img = img.resize(target_size, Image.Resampling.LANCZOS)

    if out_path.suffix.lower() in (".jpg", ".jpeg"):
        img.save(out_path, format="JPEG", quality=92, optimize=True)
    else:
        img.save(out_path, format="PNG")
    print(f"SAVED: {out_path} ({img.size[0]}x{img.size[1]})")
    return out_path


STYLE_LOCK = (
    "Ultra-cute Pixar / Disney 3D CGI animation style matching the soft 3D lighting, "
    "expressive glossy big brown eyes, natural rounded 5-finger hands, soft realistic fabric folds, "
    "and warm pastel color palette of the reference 3D animated characters. "
    "Clean cinematic 3D render, gentle sensory-friendly warm morning sunlight, soft depth of field, "
    "NO text, NO watermark, NO logos, NO subtitles, anatomically natural arms, legs, elbows, knees, and 5-finger hands."
)


def generate_refs(client: genai.Client, model: str) -> None:
    existing_style_refs = [p for p in STYLE_REFS if p.exists()]

    # 1. Master 3D character reference for An (6yo Vietnamese boy)
    generate_image(
        client,
        model,
        prompt=(
            "Using the 3D Pixar-style rendering quality, soft skin shading, big expressive eyes, and lifelike 5-finger hands "
            "from the reference images as the artistic style, create a clean full-body 3D character design sheet of a cute "
            "6-year-old Vietnamese boy named An shown side-by-side in front view (left) and 3/4 view (right) on a soft warm cream studio background. "
            "Details of An: soft dark chestnut-brown short hair with one cute playful sticking-up cowlick tuft on top, warm rosy cheeks, "
            "friendly gentle smile, wearing a soft pastel jade-teal short-sleeve polo shirt with a cream collar and cream sleeve trim, "
            "slate-navy shorts, neat white ankle socks, and light pastel-orange sneakers with cream soles. "
            "Natural child proportions, realistic 5-finger hands, natural knees and ankles. " + STYLE_LOCK
        ),
        ref_paths=existing_style_refs,
        out_path=REF_DIR / "ref-an-3d.png",
        aspect_ratio="16:9",
    )

    # 2. Master 3D character reference for Teacher (Cô giáo)
    generate_image(
        client,
        model,
        prompt=(
            "Using the 3D Pixar-style rendering quality, soft skin shading, warm expressive eyes, and lifelike 5-finger hands "
            "from the reference images as the artistic style, create a clean full-body 3D character design sheet of a kind, gentle "
            "young Vietnamese preschool female teacher (Cô giáo) shown side-by-side in front view (left) and 3/4 view (right) on a soft warm cream studio background. "
            "Details of Cô giáo: soft dark brown hair swept neatly and tied in a low bun at the nape of her neck, warm gentle smile, rosy cheeks, "
            "wearing a cozy warm apricot-peach knitted open cardigan over a soft cream blouse, soft sage-green tailored trousers, and warm brown flat shoes. "
            "Natural adult female proportions (~1.6x taller than a 6-year-old child), realistic 5-finger hands. " + STYLE_LOCK
        ),
        ref_paths=existing_style_refs,
        out_path=REF_DIR / "ref-teacher-3d.png",
        aspect_ratio="16:9",
    )

    # 3. Master 3D playground & wooden bench environment reference
    generate_image(
        client,
        model,
        prompt=(
            "Create a serene, sunlit 3D Pixar-style kindergarten schoolyard / park environment background in 16:9 widescreen, "
            "no characters yet. Soft pastel warm cream morning sky with gentle sunlight, soft rolling sage-green grassy hills, "
            "a low cream wooden picket fence far in the left background, a big shady soft-green leafy tree on the far right, "
            "a wide smooth warm sandy curved walking path running horizontally across the foreground, "
            "a classic warm honey-wood park bench with two horizontal backrest slats sitting on the right side of the path under the tree shade, "
            "and a cute soft matte coral-orange and sunny-yellow striped rubber play ball resting on the sandy path on the left. "
            + STYLE_LOCK
        ),
        ref_paths=[],
        out_path=REF_DIR / "ref-playground-3d.png",
        aspect_ratio="16:9",
    )


def generate_keyframes(client: genai.Client, model: str, only: list[str] | None = None) -> None:
    ref_an = REF_DIR / "ref-an-3d.png"
    ref_teacher = REF_DIR / "ref-teacher-3d.png"
    ref_bg = REF_DIR / "ref-playground-3d.png"
    all_refs = [ref_an, ref_teacher, ref_bg]

    jobs: list[tuple[str, list[Path], str, Path]] = [
        (
            "kf1",
            all_refs,
            (
                "3D Pixar-style wide establishing shot in the exact sunny park playground from the third reference image "
                "(same curved sandy path, green grassy hills, wooden park bench on the far right under the shady tree). "
                "On the left side of the sandy path, the exact 6-year-old Vietnamese boy An from the first reference image "
                "(jade-teal polo shirt with cream collar, navy shorts, white socks, pastel-orange sneakers, playful cowlick hair tuft) "
                "faces slightly left in a playful ready stance with both natural 5-finger hands open and elbows gently bent, "
                "catching the coral-and-yellow striped rubber ball right in mid-air in front of him with a bright happy smile. "
                "On the right-center near the wooden bench, the exact kind Vietnamese teacher from the second reference image "
                "(apricot-peach cardigan over cream blouse, low bun hair, sage trousers, brown flat shoes) stands relaxed watching warmly. "
                "Leave clean uncluttered sky in the upper area. " + STYLE_LOCK
            ),
            KF_DIR / "kf-1-catch.jpg",
        ),
        (
            "kf2",
            all_refs,
            (
                "3D Pixar-style wide shot in the exact sunny park playground from the third reference image "
                "(curved sandy path, wooden bench on the far right). "
                "On the left-center of the sandy path, the exact 6-year-old boy An from the first reference image "
                "hugs the coral-and-yellow striped play ball gently against his chest with both natural 5-finger hands wrapped warmly around it, "
                "walking steadily rightward toward the teacher in a clear natural stride with one pastel-orange sneaker firmly planted flat on the sandy ground "
                "and the other foot stepping smoothly behind. "
                "On the right-center beside the wooden bench, the exact teacher from the second reference image stands warmly smiling toward An. "
                + STYLE_LOCK
            ),
            KF_DIR / "kf-2-walk-to-teacher.jpg",
        ),
        (
            "kf3",
            all_refs,
            (
                "3D Pixar-style medium two-shot in the exact sunny park playground from the third reference image "
                "(wooden bench partly visible on the far right edge). "
                "On the left, the exact 6-year-old boy An from the first reference image stands steadily with both feet planted on the sandy path, "
                "hugging the coral-and-yellow striped ball gently to his chest with both 5-finger hands, looking politely up at the teacher with a small smile. "
                "On the right, the exact Vietnamese teacher from the second reference image turns warmly toward An, leaning slightly forward with kindness, "
                "extending one soft open-palm 5-finger hand gently toward An as she warmly asks him a question. " + STYLE_LOCK
            ),
            KF_DIR / "kf-3-teacher-ask.jpg",
        ),
        (
            "kf4",
            all_refs,
            (
                "3D Pixar-style medium close-up shot in the exact sunny park playground from the third reference image. "
                "On the left-center foreground, the exact 6-year-old boy An from the first reference image stands holding the coral-and-yellow striped ball "
                "against his chest with both 5-finger hands; he pauses thoughtfully, his shoulders softly relaxed, head tilted slightly downward, "
                "big expressive 3D brown eyes looking down at the ball in his arms as he reflects on how his body feels. "
                "On the right side of the frame, the exact teacher from the second reference image listens patiently with a gentle caring smile. "
                "Leave clean open pastel sky and soft green hill space in the top-center between An and the teacher. " + STYLE_LOCK
            ),
            KF_DIR / "kf-4-an-think.jpg",
        ),
        (
            "kf5",
            all_refs,
            (
                "3D Pixar-style medium close-up shot with the exact same camera framing and playground background as the third reference image. "
                "On the left-center foreground, the exact 6-year-old boy An from the first reference image holds the coral-and-yellow striped ball "
                "softly against his chest with relaxed drooping shoulders; he gently lifts his eyes toward the teacher on the right with a calm, "
                "slightly tired honest expression (gently half-lidded eyes, tiny soft sweat drop on his forehead, mouth slightly open speaking softly). "
                "On the right side, the exact teacher from the second reference image listens warmly and empathetically. "
                "Keep the upper-center space above An clean and uncluttered. " + STYLE_LOCK
            ),
            KF_DIR / "kf-5-an-tired.jpg",
        ),
        (
            "kf6",
            all_refs,
            (
                "3D Pixar-style medium-wide shot in the exact sunny park playground from the third reference image showing An on the left, "
                "the teacher in the center, and the full honey-wood park bench clearly visible on the right. "
                "The exact teacher from the second reference image smiles warmly and gestures gently downward-right toward the wooden park bench "
                "with a soft open 5-finger hand and relaxed bent elbow, inviting An to sit and rest. "
                "On the left, the exact boy An from the first reference image hugs his coral-and-yellow striped ball and looks toward the teacher and bench with quiet relief. "
                + STYLE_LOCK
            ),
            KF_DIR / "kf-6-teacher-point.jpg",
        ),
        (
            "kf7",
            all_refs,
            (
                "3D Pixar-style calm medium-wide shot in the exact sunny park playground from the third reference image, "
                "framed with open sunlit pastel sky and green hill on the left half of the screen and the honey-wood park bench on the right half. "
                "Sitting comfortably side-by-side on the wooden park bench: on the left side of the bench sits the exact 6-year-old boy An from the first reference image, "
                "hips resting squarely on the wooden seat, knees bent naturally over the seat edge, shorter child legs with white socks and pastel-orange sneakers "
                "at natural child height, both 5-finger hands resting peacefully on his lap, calm gentle smile; "
                "on the right side of the bench sits the exact teacher from the second reference image, hips squarely on the wooden seat, knees bent naturally, "
                "brown flat shoes planted firmly on the sandy ground, hands resting softly on her lap, looking warmly toward An. "
                "The coral-and-yellow striped play ball rests neatly on the sandy ground right beside An's orange sneakers. " + STYLE_LOCK
            ),
            KF_DIR / "kf-7-bench-rest.jpg",
        ),
        (
            "pr1",
            [ref_an, ref_bg],
            (
                "3D Pixar-style wide shot in the exact sunny park playground from the second reference image. "
                "On the left-center of the sandy path, the exact 6-year-old boy An from the first reference image stands alone "
                "hugging the coral-and-yellow striped play ball gently against his chest with both natural 5-finger hands, "
                "shoulders slightly relaxed and thoughtful expression, looking gently toward the empty honey-wood park bench visible on the right side of the path. "
                + STYLE_LOCK
            ),
            KF_DIR / "practice-1-recall-3d.jpg",
        ),
        (
            "pr2",
            [ref_bg],
            (
                "3D Pixar-style serene wide shot of the exact sunlit park playground from the reference image, no characters. "
                "On the left side of the warm sandy curved footpath rests the cute coral-and-yellow striped play ball casting a soft shadow; "
                "on the right side of the path under the shady tree stands the inviting honey-wood park bench with two backrest slats. "
                "Calm pastel morning atmosphere, clean balanced composition. " + STYLE_LOCK
            ),
            KF_DIR / "practice-2-yourturn-3d.jpg",
        ),
        (
            "pr3",
            [ref_an, ref_teacher],
            (
                "3D Pixar-style warm cozy Vietnamese home living room interior in soft afternoon sunlight. "
                "On the far left is an open wooden front door with a woven doormat and a small potted green plant; "
                "in the center background is a sunny window showing soft green trees outside; "
                "on the right is a cozy pastel sage-green sofa with a yellow cushion and a small round wooden side table with a glass of cool water. "
                "Stepping in from the left doorway is the exact 6-year-old boy An from the first reference image "
                "(jade-teal polo shirt with cream collar, navy shorts, white socks, pastel-orange sneakers, playful cowlick hair tuft), "
                "in a natural walking stride with one foot planted solidly on the wooden floor and holding a small green leaf gently in one 5-finger hand. "
                "Standing in the center-right welcoming An home is his warm smiling 3D Vietnamese mother (wearing a soft sage-green knit sweater, "
                "slate pants, cozy home slippers, shoulder-length dark brown hair), leaning slightly forward with a gentle open-palm welcoming gesture. "
                + STYLE_LOCK
            ),
            KF_DIR / "practice-3-walkhome-3d.jpg",
        ),
    ]

    for tag, refs, prompt, out in jobs:
        if only and tag not in only:
            continue
        generate_image(client, model, prompt, refs, out, aspect_ratio="16:9", target_size=(1280, 720))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("stage", choices=["refs", "keyframes"])
    parser.add_argument("--only", nargs="*", default=None)
    args = parser.parse_args()

    client, model = make_client()
    print(f"Using image model: {model}")
    if args.stage == "refs":
        generate_refs(client, model)
    else:
        generate_keyframes(client, model, only=args.only)


if __name__ == "__main__":
    main()
