// hooks/useImage.ts - 画像読み込みフック

import { useEffect, useState } from 'react';

const useImage = (url: string): [HTMLImageElement | undefined, 'loading' | 'loaded' | 'failed'] => {
  const [state, setState] = useState<{
    image?: HTMLImageElement;
    status: 'loading' | 'loaded' | 'failed';
  }>({ status: 'loading' });

  useEffect(() => {
    if (!url) return;

    const img = new Image();
    
    const onLoad = () => {
      setState({ image: img, status: 'loaded' });
    };

    const onError = () => {
      setState({ status: 'failed' });
    };

    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);
    img.src = url;

    return () => {
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
    };
  }, [url]);

  return [state.image, state.status];
};

export default useImage;
