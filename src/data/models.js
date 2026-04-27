// Hardcoded model data for demo — similar to HuggingFace model hub
export const models = [
  {
    id: 'gemma-4-e2b',
    name: 'Gemma 4 E2B',
    org: 'Google DeepMind',
    description: '경량화된 엣지 디바이스 최적화 모델. 4B 파라미터에서 8B급 성능 달성.',
    tags: ['Text Generation', 'Edge', 'Multilingual'],
    downloads: '2.4M',
    likes: 18420,
    params: '4B',
    license: 'Gemma',
    updated: '3일 전',
    trending: true,
    config: {
      pytorch: '2.4.0',
      cuda: '12.4',
      transformers: '4.45.0',
      gpu_min: 'A5000 (24GB)',
      vram: '~12GB',
      extras: ['accelerate==0.34.0', 'sentencepiece==0.2.0', 'bitsandbytes==0.44.0']
    }
  },
  {
    id: 'llama-3.2-1b',
    name: 'Llama 3.2 1B',
    org: 'Meta AI',
    description: '모바일 및 엣지 환경을 위한 초경량 모델. 1B 파라미터로도 놀라운 추론 성능.',
    tags: ['Text Generation', 'Lightweight', 'Instruction Tuning'],
    downloads: '5.1M',
    likes: 32150,
    params: '1B',
    license: 'Llama 3.2',
    updated: '1주 전',
    trending: true,
    config: {
      pytorch: '2.4.0',
      cuda: '12.1',
      transformers: '4.44.0',
      gpu_min: 'A5000 (24GB)',
      vram: '~4GB',
      extras: ['accelerate==0.33.0', 'safetensors==0.4.5']
    }
  },
  {
    id: 'mistral-7b-v03',
    name: 'Mistral 7B v0.3',
    org: 'Mistral AI',
    description: '유럽 최강의 오픈소스 LLM. Sliding Window Attention으로 긴 컨텍스트 처리에 특화.',
    tags: ['Text Generation', 'Reasoning', 'Code'],
    downloads: '8.7M',
    likes: 45200,
    params: '7B',
    license: 'Apache 2.0',
    updated: '2주 전',
    trending: false,
    config: {
      pytorch: '2.3.1',
      cuda: '12.1',
      transformers: '4.43.0',
      gpu_min: 'A5000 (24GB)',
      vram: '~16GB',
      extras: ['accelerate==0.33.0', 'flash-attn==2.6.3', 'scipy==1.14.0']
    }
  },
  {
    id: 'qwen2-7b-instruct',
    name: 'Qwen2 7B Instruct',
    org: 'Alibaba Cloud',
    description: '128K 토큰 컨텍스트 윈도우. 다국어 벤치마크에서 동급 최강 성능을 기록.',
    tags: ['Text Generation', 'Multilingual', 'Long Context'],
    downloads: '3.2M',
    likes: 21800,
    params: '7B',
    license: 'Apache 2.0',
    updated: '5일 전',
    trending: true,
    config: {
      pytorch: '2.4.0',
      cuda: '12.4',
      transformers: '4.44.0',
      gpu_min: 'A5000 (24GB)',
      vram: '~15GB',
      extras: ['accelerate==0.34.0', 'tiktoken==0.7.0']
    }
  },
  {
    id: 'phi-3-mini',
    name: 'Phi-3 Mini 3.8B',
    org: 'Microsoft',
    description: '학습 데이터 품질에 집중한 소형 모델. 3.8B에서 7B급 벤치마크 돌파.',
    tags: ['Text Generation', 'Efficient', 'Education'],
    downloads: '1.8M',
    likes: 14600,
    params: '3.8B',
    license: 'MIT',
    updated: '1주 전',
    trending: false,
    config: {
      pytorch: '2.3.0',
      cuda: '12.1',
      transformers: '4.43.0',
      gpu_min: 'A5000 (24GB)',
      vram: '~8GB',
      extras: ['accelerate==0.33.0', 'einops==0.8.0']
    }
  },
  {
    id: 'deepseek-coder-v2',
    name: 'DeepSeek Coder V2',
    org: 'DeepSeek',
    description: 'MoE 아키텍처 기반 코드 특화 모델. 236B 중 21B만 활성화하여 속도와 성능 모두 확보.',
    tags: ['Code Generation', 'MoE', 'Fill-in-the-middle'],
    downloads: '920K',
    likes: 8900,
    params: '16B (active)',
    license: 'DeepSeek',
    updated: '3일 전',
    trending: true,
    config: {
      pytorch: '2.4.0',
      cuda: '12.4',
      transformers: '4.45.0',
      gpu_min: 'A6000 (48GB)',
      vram: '~38GB',
      extras: ['accelerate==0.34.0', 'flash-attn==2.6.3', 'deepspeed==0.15.0']
    }
  }
];

export const gpuOptions = [
  { id: 'a5000', name: 'NVIDIA A5000', vram: '24GB GDDR6', price: '₩2,800/시간', available: 12, icon: '⚡' },
  { id: 'a6000', name: 'NVIDIA A6000', vram: '48GB GDDR6', price: '₩5,200/시간', available: 4, icon: '🔥' },
];
