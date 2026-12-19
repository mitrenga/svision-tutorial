const { CPCPlatform } = await import('./svision/js/platform/canvas2D/cpc/cpcPlatform.js?ver='+window.srcVersion);
// begin code

/**
 * An Amstrad CPC 464 on its monitor: the 320x200 desktop (a pixel of mode 1
 * is a logical pixel) and a border of at least 16 pixels the models recolour.
 */
export function appPlatform() {
  return new CPCPlatform({
    width: 320,
    height: 200,
    pixelAspect: 1,
    minimalBorder: 16
  });
} // appPlatform
