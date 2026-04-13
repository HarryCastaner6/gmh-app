import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export const IAMMapSection = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    
    const playVideo = async () => {
      try {
        v.muted = true;
        v.playsInline = true;
        v.setAttribute('playsinline', 'true');
        v.setAttribute('webkit-playsinline', 'true');
        v.preload = 'auto';
        v.defaultMuted = true;
        
        // Wait for video to be ready
        if (v.readyState < 3) {
          await new Promise(resolve => {
            v.addEventListener('loadeddata', resolve, { once: true });
          });
        }
        
        await v.play();
      } catch (e) {
        console.log('Video autoplay failed, user interaction may be required');
      }
    };
    
    playVideo();
    
    // Also try to play on user interaction
    const handleInteraction = () => {
      if (v.paused) {
        v.play().catch(() => {});
      }
    };
    
    document.addEventListener('click', handleInteraction, { once: true });
    
    return () => {
      document.removeEventListener('click', handleInteraction);
    };
  }, []);

  return (
    <section className="py-20 bg-gradient-to-br from-gmh-slate via-blue-900 to-gmh-slate relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-6xl font-bold text-white mb-8 leading-tight">
            The Impact Map - IAM MAP
          </h2>
          <p className="text-lg text-white/90 max-w-6xl mx-auto leading-relaxed">
            A living world map where every connection, every act of mentorship, and every moment of shared wisdom becomes visible. The Impact Map reveals how knowledge, values, and purpose are spreading across the globe — creating a transparent, abundant, and ethical architecture for humanity&apos;s future.
          </p>
        </div>

        {/* Map Container */}
        <div className="relative mb-16">
          <div className="bg-gradient-to-br from-gmh-slate-light to-gmh-slate rounded-3xl p-8 border-4 border-gmh-amber shadow-2xl">
            <div className="relative h-96 bg-gmh-slate-dark rounded-2xl overflow-hidden">
              {/* Video background */}
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover rounded-2xl"
                autoPlay
                loop
                muted
                playsInline
                controls={false}
                preload="auto"
                poster="/lovable-uploads/globe-night-lights.png"
                aria-hidden="true"
                style={{ pointerEvents: 'none' }}
                onLoadedData={() => {
                  const v = videoRef.current;
                  if (v) {
                    v.muted = true;
                    v.setAttribute('playsinline', 'true');
                    v.setAttribute('webkit-playsinline', 'true');
                    void v.play().catch(() => {});
                  }
                }}
              >
                <source src="/videos/iam-map-bg.mov" type="video/mp4" />
                <source src="/videos/iam-map-bg.mov" type="video/quicktime" />
              </video>
              
              {/* Fallback background image if video doesn't load */}
              <div
                className="hidden"
                aria-hidden="true"
              />
              
              {/* Lighter overlay to keep text readable but show video */}
              <div className="absolute inset-0 bg-gradient-to-br from-gmh-slate/30 via-gmh-slate/20 to-gmh-slate/40 rounded-2xl"></div>
              
              {/* Center overlay content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <h3 className="text-4xl font-bold text-gmh-amber mb-4 drop-shadow-2xl">The MAP</h3>
                  <p className="text-white/95 mb-6 drop-shadow-lg text-lg">Interactive impact visualization</p>
                  <div className="bg-gmh-slate/80 border border-gmh-amber/40 rounded-lg p-6 max-w-md mx-auto backdrop-blur-sm shadow-2xl">
                    <p className="text-lg text-gmh-amber font-semibold mb-3 flex items-center justify-center gap-2">
                      <span className="animate-pulse">🚀</span>
                      Coming Soon
                    </p>
                    <p className="text-sm text-white/90 leading-relaxed">
                      Be the first to explore global mentorship impact data and see how we're transforming lives worldwide
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Scattered dots representing global connections */}
              <div className="absolute top-20 left-32 w-3 h-3 bg-pink-400 rounded-full animate-pulse"></div>
              <div className="absolute top-16 right-40 w-2 h-2 bg-green-400 rounded-full animate-pulse delay-100"></div>
              <div className="absolute bottom-24 left-48 w-4 h-4 bg-blue-400 rounded-full animate-pulse delay-200"></div>
              <div className="absolute bottom-32 right-24 w-3 h-3 bg-yellow-400 rounded-full animate-pulse delay-300"></div>
              <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-500"></div>
              <div className="absolute top-28 left-2/3 w-3 h-3 bg-orange-400 rounded-full animate-pulse delay-700"></div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="text-center mb-12">
          <p className="text-xl text-white/90 max-w-5xl mx-auto leading-relaxed">
            The Impact Map is more than data — it&apos;s the collective story of humanity&apos;s progress. Together, we illuminate the pathways of knowledge, healing, and transformation. This shared pool of insight allows us to co-create a world where abundance, purpose, and unity guide our evolution.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4">
          <Button
            onClick={() => navigate("/impact-map")}
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-gmh-slate px-8 py-4 text-lg font-bold rounded-full min-w-[240px]"
          >
            Preview the Impact Map
          </Button>
          <p className="text-sm text-white/70">
            Join our waitlist to be notified when the full interactive map launches
          </p>
        </div>
      </div>
    </section>
  );
};