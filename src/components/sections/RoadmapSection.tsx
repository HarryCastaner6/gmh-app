import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const RoadmapSection = () => {
  const navigate = useNavigate();

  const phases = [
    {
      title: "Phase 1 – Alpha Launch (Complete)",
      description: "Public mentor profiles, Scout AI matching, and the first Finder & Mentor experiences launched Sept 24th.",
      status: "Complete ✓",
      statusColor: "bg-green-600 text-white"
    },
    {
      title: "Phase 1 – ALPHA Phase (Current)",
      description: "Building momentum and community. Pre-registration open for priority access at full launch.",
      status: "Live Now",
      statusColor: "bg-gmh-amber text-white"
    },
    {
      title: "Phase 3 – Full Launch",
      description: "Messaging, booking, payments, reviews, and an expanded Business Resources. A thriving global community begins to flourish.",
      status: "Coming Soon",
      statusColor: "bg-blue-600 text-white"
    },
    {
      title: "Phase 3 – Beta Launch & Public Revolution",
      description: "Group mentoring, corporate partnerships, advanced AI, mobile app, and a global marketplace. GMH goes public worldwide.",
      status: "Future Vision", 
      statusColor: "bg-gmh-slate text-white"
    }
  ];

  const timeline = [
    { year: "2017", event: "Sophia's spark of inspiration.", completed: true },
    { year: "2018–2021", event: "Research & foundations.", completed: true },
    { year: "2022–2023", event: "Team building & partnerships.", completed: true },
    { year: "2024", event: "Strategy & world-class tech planning.", current: true },
    { year: "2025", event: "Alpha Launch — we begin.", future: true }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gmh-slate mb-8">
            Our Roadmap to Revolution
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
            We're building the future of mentorship, step by step. From Alpha to Beta, here's how Get Myself Help is transforming human connection, learning, and growth.
          </p>
        </div>

        {/* Phases */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {phases.map((phase, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-gmh-amber">
              <div className="mb-6">
                <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium mb-4 ${phase.statusColor}`}>
                  {phase.status}
                </div>
                <h3 className="text-xl font-bold text-gmh-slate mb-4">
                  {phase.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {phase.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-gmh-slate text-center mb-12">
            Our Journey So Far
          </h3>
          
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-gmh-amber via-blue-600 to-gray-300 transform md:-translate-x-1/2"></div>
            
            {timeline.map((item, index) => (
              <div key={index} className="relative flex items-center mb-8 last:mb-0">
                {/* Timeline dot */}
                <div className={`absolute left-0 md:left-1/2 w-8 h-8 rounded-full border-4 border-white shadow-lg transform md:-translate-x-1/2 ${
                  item.completed ? 'bg-gmh-amber' : 
                  item.current ? 'bg-blue-600' : 
                  'bg-gray-300'
                }`}>
                  {item.completed && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div className={`ml-12 md:ml-0 md:w-5/12 ${index % 2 === 0 ? 'md:pr-8 md:text-right' : 'md:pl-8 md:ml-auto'}`}>
                  <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <h4 className="font-bold text-gmh-slate text-lg">{item.year}</h4>
                    <p className="text-gray-600">{item.event}</p>
                    {item.current && (
                      <span className="inline-block mt-2 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                        planning the tech
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button
            onClick={() => navigate("/founding-members")}
            className="bg-gradient-to-r from-gmh-amber to-blue-600 hover:from-gmh-amber/90 hover:to-blue-600/90 text-white px-8 py-4 text-lg font-semibold rounded-full min-w-[240px]"
          >
            Be Part of the Journey
          </Button>
        </div>
      </div>
    </section>
  );
};