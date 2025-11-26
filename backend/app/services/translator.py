# services/translator.py
from pathlib import Path
from transformers import MarianTokenizer, MarianMTModel
import torch
import logging
from typing import List

logger = logging.getLogger("translator")

class Translator:
    def __init__(self, models_dir: Path):
        self.models_dir = Path(models_dir)
        # assuming a single model folder named opus-mt-ru-en under models_dir
        # adapt to discover multiple models if you need
        candidate = self.models_dir / "opus-mt-ru-en"
        if not candidate.exists():
            raise FileNotFoundError(f"Model not found at {candidate}")
        self.model_dir = candidate
        self.model_name = candidate.name
        self.tokenizer = MarianTokenizer.from_pretrained(str(self.model_dir))
        # load with torch
        self.model = MarianMTModel.from_pretrained(str(self.model_dir))
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model.to(self.device)
        self.model.eval()
        self.ready = True
        logger.info(f"Loaded model {self.model_name} on {self.device}")

    def translate_batch(self, texts: List[str], target: str = "en", max_length: int = 256) -> List[str]:
  
        inputs = self.tokenizer(texts, return_tensors="pt", padding=True, truncation=True, max_length=max_length)
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        with torch.no_grad():
            outputs = self.model.generate(**inputs, max_length=max_length)
        out = self.tokenizer.batch_decode(outputs, skip_special_tokens=True)
        return out

