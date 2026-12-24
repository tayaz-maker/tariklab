"""The engravings on the covers: written descriptions, drawn by an open image model on an ordinary processor.

    python gravur.py <folder with the model> <folder for the prints> [print,print]

Model: FLUX.2 [klein] 4B by Black Forest Labs, Apache License 2.0 (huggingface.co/black-forest-labs/FLUX.2-klein-4B), folders
scheduler, text_encoder, tokenizer, transformer and vae. gravur.json holds every description, its seed and, where a gold print
was printed again in the colours of its game, the print it was made from. No picture from anywhere else goes in.
One print takes about three minutes on two cores and 8 GB of memory; the weights are read from the disk as they are needed.
"""
import json, sys
from pathlib import Path

import torch
from diffusers import AutoencoderKLFlux2, FlowMatchEulerDiscreteScheduler, Flux2KleinPipeline, Flux2Transformer2DModel
from PIL import Image
from safetensors import safe_open
from transformers import AutoTokenizer, Qwen3Config, Qwen3Model
from transformers.models.qwen3.modeling_qwen3 import Qwen3RotaryEmbedding

HERE = Path(__file__).resolve().parent
LAYERS = 28  # the pipeline reads the text at layers 9, 18 and 27


def words(model, texts):
    """Descriptions to numbers, once for all prints; the text model leaves the memory before the drawing begins."""
    tokenizer = AutoTokenizer.from_pretrained(model / "tokenizer")
    config = Qwen3Config.from_pretrained(model / "text_encoder")
    config.num_hidden_layers = LAYERS
    if getattr(config, "layer_types", None):
        config.layer_types = config.layer_types[:LAYERS]
    config._attn_implementation = "sdpa"
    with torch.device("meta"):
        net = Qwen3Model(config)
    index = json.loads((model / "text_encoder/model.safetensors.index.json").read_text())["weight_map"]
    files = {f: safe_open(str(model / "text_encoder" / f), framework="pt") for f in set(index.values())}
    net.load_state_dict({k: files[index["model." + k]].get_tensor("model." + k) for k in net.state_dict()}, assign=True, strict=True)
    net.rotary_emb = Qwen3RotaryEmbedding(config)
    net = net.to(torch.bfloat16).eval()
    out = []
    with torch.inference_mode():
        for text in texts:
            line = tokenizer.apply_chat_template([{"role": "user", "content": text}], tokenize=False, add_generation_prompt=True, enable_thinking=False)
            t = tokenizer(line, return_tensors="pt", padding="max_length", truncation=True, max_length=512)
            states = net(input_ids=t["input_ids"], attention_mask=t["attention_mask"], output_hidden_states=True, use_cache=False).hidden_states
            out.append(torch.cat([states[k] for k in (9, 18, 27)], dim=-1))
    return out


def press(model):
    with torch.device("meta"):
        net = Flux2Transformer2DModel.from_config(json.loads((model / "transformer/config.json").read_text()))
    weights = safe_open(str(model / "transformer/diffusion_pytorch_model.safetensors"), framework="pt")
    net.load_state_dict({k: weights.get_tensor(k) for k in weights.keys()}, assign=True, strict=True)
    pipe = Flux2KleinPipeline(
        scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained(model / "scheduler"),
        vae=AutoencoderKLFlux2.from_pretrained(model / "vae", torch_dtype=torch.bfloat16).eval(),
        text_encoder=None, tokenizer=None, transformer=net.eval(), is_distilled=True,
    )
    pipe.set_progress_bar_config(disable=True)
    return pipe


if __name__ == "__main__":
    model, folder = Path(sys.argv[1]), Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    book = json.loads((HERE / "gravur.json").read_text())
    names = [n for n in (sys.argv[3].split(",") if len(sys.argv) > 3 else book["prints"]) if not (folder / f"{n}.png").exists()]
    full = lambda p: p["text"].join(book["styles"][p["style"]])
    texts = words(model, [full(book["prints"][n]) for n in names])
    pipe = press(model)
    for name, text in zip(names, texts):
        p = book["prints"][name]
        with torch.inference_mode():
            picture = pipe(
                prompt_embeds=text, width=book["size"][0], height=book["size"][1], num_inference_steps=book["steps"], guidance_scale=1.0,
                generator=torch.Generator().manual_seed(p["seed"]), output_type="pil",
                image=[Image.open(folder / f"{p['from']}.png").convert("RGB")] if "from" in p else None,
            ).images[0]
        picture.save(folder / f"{name}.png")
        print(name, flush=True)
