import {AutomotiveShowcase3D} from '../components/AutomotiveShowcase3D';
import {BeforeAfterSlider} from '../components/MotionPrimitives';
import {MEDIA} from '../data/galsonData';

/**
 * Clean standalone embed page for WordPress / Elementor HTML iframes (/embed-3d).
 */
export function Embed3DPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <main className="w-full min-h-screen lg:h-screen bg-[#0A0A0C] lg:overflow-hidden">
      <AutomotiveShowcase3D onNavigate={onNavigate} embedded />
    </main>
  );
}

/**
 * Clean standalone Before/After restoration slider embed for WordPress / Elementor (/embed-before-after).
 */
export function EmbedBeforeAfterPage() {
  return (
    <main className="w-full min-h-screen bg-[#0D0D0F] p-3 sm:p-5 flex items-center justify-center">
      <div className="w-full max-w-[1280px]">
        <BeforeAfterSlider
          beforeSrc={MEDIA.collisionBefore}
          afterSrc={MEDIA.collisionAfter}
          beforeLabel="Prep Bay · Illustrative Damage"
          afterLabel="Downdraft Booth · Illustrative Finish"
        />
      </div>
    </main>
  );
}
