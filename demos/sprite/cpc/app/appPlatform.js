const { CPCPlatform } = await import('./svision/js/platform/canvas2D/cpc/cpcPlatform.js?ver='+window.srcVersion);
// begin code

export function appPlatform() {
  return new CPCPlatform({width: 320, height: 200, pixelAspect: 1, minimalBorder: 16});
} // appPlatform
