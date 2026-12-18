import unittest

from google.genai import types

from app.llm import GeminiClient


class GeminiGenerationConfigTests(unittest.TestCase):
  def test_gemini_4_uses_thinking_level_and_omits_sampling_temperature(self):
    client = GeminiClient("test-key", "gemini-4-hydrogen")

    config = client._generation_config(types, "system")

    self.assertEqual(config.thinking_config.thinking_level.value.lower(), "medium")
    self.assertIsNone(config.thinking_config.thinking_budget)
    self.assertIsNone(config.temperature)
    self.assertEqual(config.max_output_tokens, 65536)

  def test_gemini_3_keeps_its_token_thinking_budget(self):
    client = GeminiClient("test-key", "gemini-3.6-flash")

    config = client._generation_config(types, "system")

    self.assertEqual(config.thinking_config.thinking_budget, 8192)
    self.assertIsNone(config.thinking_config.thinking_level)
    self.assertEqual(config.temperature, 0.75)


if __name__ == "__main__":
  unittest.main()
