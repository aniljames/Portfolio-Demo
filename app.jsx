const { useState, useEffect, useRef } = React;

// ---------------------------------
// ANIMATION & INTERACTION WRAPPERS
// ---------------------------------

const TiltCard = ({ children, className = "", style = {} }) => {
    const cardRef = useRef(null);
    const [tiltStyle, setTiltStyle] = useState({});

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate tilt degrees
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        
        setTiltStyle({
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            transition: 'none',
            zIndex: 10
        });
    };

    const handleMouseLeave = () => {
        setTiltStyle({
            transform: `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
            transition: 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
            zIndex: 1
        });
    };

    return (
        <div 
            ref={cardRef} 
            onMouseMove={handleMouseMove} 
            onMouseLeave={handleMouseLeave} 
            className={`tilt-card ${className}`} 
            style={{ ...style, ...tiltStyle }}
        >
            <div className="tilt-inner w-full h-full">
                {children}
            </div>
        </div>
    );
};

const MagneticElement = ({ children, className = "", strength = 0.3 }) => {
    const elRef = useRef(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        if (!elRef.current) return;
        const rect = elRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * strength;
        const y = (e.clientY - rect.top - rect.height / 2) * strength;
        setPosition({ x, y });
    };

    const handleMouseLeave = () => {
        setPosition({ x: 0, y: 0 });
    };

    return (
        <div
            ref={elRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`inline-block ${className}`}
            style={{ 
                transform: `translate(${position.x}px, ${position.y}px)`, 
                transition: position.x === 0 ? 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none' 
            }}
        >
            {children}
        </div>
    );
};

// ---------------------------------
// MAIN APP COMPONENT
// ---------------------------------

const App = () => {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [scrollY, setScrollY] = useState(0);
    const galleryRef = useRef(null);

    useEffect(() => {
        // Track scroll for parallax
        const handleScroll = () => {
            setScrollY(window.scrollY);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });

        // Fade Up / Stagger Intersection Observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.fade-up, .fade-up-stagger, .reveal-text').forEach(el => observer.observe(el));

        // Dark Mode Trigger Observer
        const colorObserver = new IntersectionObserver((entries) => {
            const entry = entries[0];
            setIsDarkMode(entry.isIntersecting);
        }, { threshold: 0.2 });
        
        if (galleryRef.current) {
            colorObserver.observe(galleryRef.current);
        }

        return () => {
            window.removeEventListener('scroll', handleScroll);
            observer.disconnect();
            colorObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, [isDarkMode]);

    useEffect(() => {
        if (window.feather) {
            window.feather.replace();
        }
    });

    return (
        <div className="w-full relative">
            <HeroSection scrollY={scrollY} />
            <SkillsBento />
            <ExperienceList />
            <div ref={galleryRef}>
                <ProjectGallery scrollY={scrollY} />
            </div>
            <Footer />
        </div>
    );
};

// ---------------------------------
// SECTIONS
// ---------------------------------

const HeroSection = ({ scrollY }) => {
    return (
        <section className="min-h-screen flex flex-col justify-center items-center px-6 relative overflow-hidden bg-white/50">
            {/* Parallax Background */}
            <div 
                className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] opacity-40 -z-10"
                style={{ transform: `translateY(${scrollY * 0.4}px)` }}
            ></div>
            
            <div className="max-w-4xl mx-auto text-center z-10" style={{ transform: `translateY(${scrollY * 0.1}px)` }}>
                <p className="text-sm tracking-applewide text-gray-400 mb-6 font-semibold fade-up delay-100">Senior Product Designer</p>
                <h1 className="text-7xl md:text-9xl font-bold text-appleBlack leading-[0.9] mb-8 tracking-tighter fade-up delay-200">
                    Logic. <br/>
                    <span className="text-gray-300 inline-block transform hover:rotate-3 transition-transform duration-500 cursor-default">Beauty.</span>
                </h1>
                <p className="text-xl md:text-3xl text-gray-500 max-w-3xl mx-auto font-light leading-relaxed mb-14 fade-up delay-300">
                    Bridging the gap between machine intelligence and human intuition. Creating emotional design for the next era.
                </p>
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center fade-up delay-400">
                    <MagneticElement strength={0.4}>
                        <button className="bg-appleBlack text-white px-10 py-5 rounded-full font-medium hover:scale-105 transform transition-all duration-300 shadow-2xl flex items-center gap-2 group">
                            View Work <i data-feather="arrow-right" className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"></i>
                        </button>
                    </MagneticElement>
                    <MagneticElement strength={0.2}>
                        <button className="glass text-appleBlack px-10 py-5 rounded-full font-medium hover:bg-white/80 transition-colors duration-300">
                            Read Story
                        </button>
                    </MagneticElement>
                </div>
            </div>
        </section>
    );
};

const SkillsBento = () => {
    return (
        <section className="py-32 px-6 md:px-12 max-w-[1400px] mx-auto relative z-10 bg-transparent">
            <div className="mb-20 fade-up max-w-2xl reveal-text">
                <h2 className="text-5xl md:text-6xl font-bold tracking-tighter mb-6 text-appleBlack">The Toolkit.</h2>
                <p className="text-2xl text-gray-500 font-light leading-relaxed">Structured disciplines paired with boundless execution for human-centered algorithms.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-[300px] fade-up-stagger">
                {/* Large Card */}
                <TiltCard className="glass bento-card rounded-[2rem] p-10 md:col-span-2 bg-[#FAFAFA]/80 flex flex-col justify-between">
                    <div className="w-14 h-14 bg-appleBlack text-white rounded-[1rem] flex items-center justify-center mb-6 shadow-xl transform transition-transform hover:scale-110">
                        <i data-feather="eye"></i>
                    </div>
                    <div>
                        <h3 className="text-3xl font-semibold mb-3 tracking-tight">Visual Design</h3>
                        <p className="text-gray-500 font-light text-lg leading-relaxed">Crafting high-fidelity interfaces with strict adherence to grid systems, negative space, and typographic hierarchy.</p>
                    </div>
                </TiltCard>

                {/* Vertical Card */}
                <TiltCard className="glass bento-card rounded-[2rem] p-10 bg-[#F5F5F7]/80 md:col-span-1 md:row-span-2 flex flex-col justify-between overflow-hidden relative">
                    <div className="relative z-10">
                        <MagneticElement strength={0.5}>
                            <div className="w-14 h-14 bg-white rounded-[1rem] flex items-center justify-center mb-6 shadow-sm">
                                <i data-feather="mouse-pointer" className="text-appleBlack"></i>
                            </div>
                        </MagneticElement>
                        <h3 className="text-3xl font-semibold mb-3 tracking-tight">Interactions</h3>
                        <p className="text-gray-500 font-light text-lg leading-relaxed z-10 relative">Custom springs, fluid layouts, and micro-delight moments that effortlessly elevate the user experience.</p>
                    </div>
                    <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white rounded-full blur-3xl opacity-70 transition-transform duration-1000 group-hover:scale-110"></div>
                </TiltCard>

                {/* Medium Data Card */}
                <TiltCard className="glass bento-card rounded-[2rem] p-10 bg-[#F5F5F7]/80 flex flex-col justify-between group">
                     <div className="text-5xl font-bold tracking-tighter text-gray-300 transform transition-transform duration-500 group-hover:-translate-y-2">01</div>
                     <div>
                        <h3 className="text-2xl font-semibold mb-2">Systems</h3>
                        <p className="text-gray-500 font-light">Scalable components.</p>
                     </div>
                </TiltCard>

                 {/* Medium Data Card */}
                 <TiltCard className="glass bento-card rounded-[2rem] p-10 bg-[#FAFAFA]/80 flex flex-col justify-between group">
                     <div className="text-5xl font-bold tracking-tighter text-gray-300 transform transition-transform duration-500 group-hover:-translate-y-2">02</div>
                     <div>
                        <h3 className="text-2xl font-semibold mb-2">Metrics</h3>
                        <p className="text-gray-500 font-light">Data-driven iteration.</p>
                     </div>
                </TiltCard>

                {/* Horizontal Card */}
                <TiltCard className="glass bento-card rounded-[2rem] p-10 md:col-span-2 bg-gradient-to-br from-[#FAFAFA]/90 to-[#F5F5F7]/90 flex items-center justify-between">
                    <div className="max-w-xs">
                        <h3 className="text-3xl font-semibold mb-3 tracking-tight">Prototyping</h3>
                        <p className="text-gray-500 font-light text-lg">From static vectors to high-fidelity living code prototypes.</p>
                    </div>
                    <div className="hidden sm:flex space-x-3">
                        <MagneticElement><div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center"><i data-feather="figma" className="w-6 h-6 text-gray-600"></i></div></MagneticElement>
                        <MagneticElement><div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center"><i data-feather="terminal" className="w-6 h-6 text-gray-600"></i></div></MagneticElement>
                        <MagneticElement><div className="w-14 h-14 rounded-full bg-appleBlack shadow-xl flex items-center justify-center transform hover:scale-110 transition-transform"><i data-feather="zap" className="w-6 h-6 text-white"></i></div></MagneticElement>
                    </div>
                </TiltCard>
            </div>
        </section>
    );
};

const ExperienceList = () => {
    const experiences = [
        { role: "Staff Designer", company: "Google DeepMind", year: "2023 - Present", desc: "Leading the core UI logic for predictive neural interfaces." },
        { role: "Product Designer", company: "Apple", year: "2019 - 2023", desc: "Designed native interaction metaphors for Spatial Computing." },
        { role: "Design Engineer", company: "Stripe", year: "2017 - 2019", desc: "Built scalable frontend component systems and micro-interactions." }
    ];

    return (
        <section className="py-24 px-6 md:px-12 max-w-[1000px] mx-auto relative z-10 bg-white fade-up" style={{ paddingBottom: "160px" }}>
            <div className="mb-16">
                <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4 text-appleBlack">Trajectory.</h2>
                <p className="text-xl text-gray-500 font-light">A history of shaping complex algorithms into purely human experiences.</p>
            </div>
            
            <div className="space-y-0">
                {experiences.map((exp, idx) => (
                    <MagneticElement key={idx} strength={0.02} className="w-full block">
                        <div className="group border-t border-gray-200 py-10 flex flex-col md:flex-row md:items-center justify-between hover:bg-[#FAFAFA] transition-colors rounded-3xl md:-mx-8 md:px-8 cursor-default">
                            <div className="md:w-1/3 mb-4 md:mb-0">
                                <h3 className="text-2xl md:text-3xl font-bold text-appleBlack group-hover:translate-x-2 transition-transform duration-500">{exp.role}</h3>
                                <p className="text-gray-400 font-medium tracking-applewide text-xs mt-3 uppercase">{exp.company}</p>
                            </div>
                            <div className="md:w-2/3 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <p className="text-gray-500 font-light text-lg md:text-xl leading-relaxed max-w-md">{exp.desc}</p>
                                <span className="text-gray-400 font-medium tracking-widest text-sm whitespace-nowrap bg-gray-50 px-4 py-2 rounded-full border border-gray-100">{exp.year}</span>
                            </div>
                        </div>
                    </MagneticElement>
                ))}
            </div>
        </section>
    );
};

const ProjectGallery = ({ scrollY }) => {
    const projects = [
        {
            title: "Lumina",
            subtitle: "AI Health Interface",
            desc: "A biometric analytics dashboard translating raw organic data into serene, glanceable insights without the cognitive overload.",
            color: "from-blue-600/30 to-cyan-400/20"
        },
        {
            title: "Nexus",
            subtitle: "Decentralized OS",
            desc: "Redefining the windowed desktop paradigm for a spatial, node-based computing future.",
            color: "from-purple-600/30 to-pink-500/20"
        },
        {
            title: "Aether",
            subtitle: "Spatial Commerce",
            desc: "An ethereal shopping experience blending reality with holographic 3D product projection. The future is tactile.",
            color: "from-emerald-500/30 to-teal-400/20"
        }
    ];

    return (
        <section className="py-32 px-6 md:px-12 relative deepmind-bg border-t border-white/10 mt-32 min-h-screen">
            {/* Parallax Background Grid in DeepMind layer */}
            <div 
                className="node-grid absolute inset-0 opacity-20 pointer-events-none"
                style={{ transform: `translateY(${scrollY * -0.1}px)` }}
            ></div>
            
            <div className="max-w-[1400px] mx-auto relative z-10 text-white">
                <div className="mb-32 fade-up">
                    <p className="text-sm tracking-applewide text-gray-400 mb-6 font-medium flex items-center gap-2"><span className="text-[#00FFCC] animate-pulse">●</span> SELECTED WORKS</p>
                    <h2 className="text-6xl md:text-8xl font-bold tracking-tighter reveal-text">Fluid <br/>Intelligence.</h2>
                </div>

                <div className="space-y-40">
                    {projects.map((project, idx) => (
                        <div key={idx} className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-center fade-up group">
                            {/* Adding Tilt to the Project Cards too */}
                            <TiltCard className="w-full lg:w-3/5 h-96 lg:h-[600px] rounded-[3rem] glass-dark relative overflow-hidden bento-card cursor-pointer">
                                <div className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-40 mix-blend-screen transition-transform duration-[2000ms] group-hover:scale-110`}></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl group-hover:scale-[2.5] group-hover:bg-white/10 transition-all duration-1000 ease-out"></div>
                                <div className="absolute inset-0 border border-white/10 rounded-[3rem] mix-blend-overlay"></div>
                                <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20">
                                     <MagneticElement strength={0.2}>
                                         <div className="glass-dark px-6 py-3 rounded-full text-white text-sm tracking-widest uppercase backdrop-blur-md border border-white/20 hover:bg-white hover:text-black transition-colors">
                                             Explore Case Study
                                         </div>
                                     </MagneticElement>
                                </div>
                            </TiltCard>
                            
                            <div className="w-full lg:w-2/5">
                                <p className="text-[#00FFCC] font-medium tracking-applewide text-xs uppercase mb-4">{project.subtitle}</p>
                                <h3 className="text-5xl lg:text-6xl font-bold tracking-tighter mb-6">{project.title}</h3>
                                <p className="text-gray-400 text-xl font-light leading-relaxed mb-10 max-w-lg">{project.desc}</p>
                                <MagneticElement strength={0.3}>
                                    <button className="glass-dark hover:bg-white hover:text-black transition-colors duration-500 w-16 h-16 rounded-full flex items-center justify-center group/btn shadow-xl">
                                        <i data-feather="arrow-right" className="transform group-hover/btn:translate-x-1 transition-transform"></i>
                                    </button>
                                </MagneticElement>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

const Footer = () => {
    return (
        <section className="py-32 px-6 relative bg-black border-t border-white/10 overflow-hidden">
            <div className="max-w-4xl mx-auto text-center fade-up">
                <MagneticElement>
                    <i data-feather="message-circle" className="text-gray-600 w-10 h-10 mx-auto mb-10"></i>
                </MagneticElement>
                
                <blockquote className="text-3xl md:text-5xl text-gray-300 font-light leading-tight mb-12 relative tracking-tight">
                    <span className="text-[#00FFCC] absolute -top-10 -left-10 text-8xl opacity-20 font-serif transform transition-transform duration-1000 hover:rotate-12 hover:scale-110">"</span>
                    An exceptional eye for extreme structural rationality and breathtaking emotional aesthetics. Bridging machine intelligence with human grace.
                    <span className="text-[#00FFCC] absolute -bottom-10 -right-10 text-8xl opacity-20 font-serif transform transition-transform duration-1000 hover:-rotate-12 hover:scale-110">"</span>
                </blockquote>
                
                <p className="text-white text-lg font-medium tracking-wide mb-1">Elena Rostova</p>
                <p className="text-gray-500 text-sm tracking-applewide">Design Director @ Global AI</p>

                <div className="mt-32 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs font-semibold tracking-applewide text-gray-600 gap-8">
                    <p className="hover:text-white transition-colors cursor-default">© 2026 ANIL JAMES PORTFOLIO</p>
                    <div className="flex gap-8">
                        <MagneticElement strength={0.15}><a href="#" className="hover:text-white transition-colors block">DRIBBBLE</a></MagneticElement>
                        <MagneticElement strength={0.15}><a href="#" className="hover:text-white transition-colors block">X (TWITTER)</a></MagneticElement>
                        <MagneticElement strength={0.15}><a href="#" className="hover:text-white transition-colors block">LINKEDIN</a></MagneticElement>
                    </div>
                </div>
            </div>
        </section>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
