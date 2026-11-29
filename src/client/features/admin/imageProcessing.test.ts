import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_WIDTH, targetSize, THUMBNAIL_WIDTH } from './imageProcessing';

describe('targetSize', () => {
  it('réduit une photo de téléphone en gardant les proportions', () => {
    expect(targetSize(4032, 3024, MAX_IMAGE_WIDTH)).toEqual({ width: 1920, height: 1440 });
    expect(targetSize(4032, 3024, THUMBNAIL_WIDTH)).toEqual({ width: 480, height: 360 });
  });

  it('n’agrandit jamais une petite image', () => {
    expect(targetSize(800, 600, MAX_IMAGE_WIDTH)).toEqual({ width: 800, height: 600 });
  });

  it('limite aussi la hauteur des images très hautes', () => {
    expect(targetSize(1000, 10000, MAX_IMAGE_WIDTH)).toEqual({ width: 400, height: 4000 });
  });
});
