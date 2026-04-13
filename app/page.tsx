"use client";

import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { Chart as GoogleChart } from "react-google-charts";

Chart.defaults.color = '#64748b';
Chart.defaults.font.family = 'Inter'; 

const MOCK_DATA = [
    {
        id: "msft", name: "Microsoft", sector: "Information Technology", domain: "microsoft.com", 
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
        finScore: 88, impScore: 74, msciScore: 81,
        intValue: 1.12, intUnit: "PUE", absFootprint: 14, envHandprint: 30,
        historicalScope: { s1s2: 5, s3: 15 }, currentScope: { s1s2: 4, s3: 10, cat1: 3 },
        predictiveData: { timeline: ['2024', '2025', '2026', '2027'], capex: [14, 12, 9, 7], sbti: [14, 12, 10, 8] },
        scenarios: {
            orderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [20, 30, 10, 40] },
            disorderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [30, 70, 30, 60] },
            hothouse: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [60, 20, 90, 80] }
        },
        tracing: { efProvider: "EPA eGRID 2024 V1.2", dataProvider: "Microsoft Environmental Report FY23" }
    },
    {
        id: "holcim", name: "Holcim", sector: "Materials", domain: "holcim.com",
        logoUrl: "/logos/holcim.png",
        finScore: 78, impScore: 92, msciScore: 65,
        intValue: 610, intUnit: "kgCO2e / Metric Ton of Product", absFootprint: 120, envHandprint: 10,
        historicalScope: { s1s2: 80, s3: 40 }, currentScope: { s1s2: 70, s3: 50, cat1: 15 },
        predictiveData: { timeline: ['2024', '2025', '2026', '2027'], capex: [120, 110, 105, 90], sbti: [120, 100, 80, 60] },
        scenarios: {
            orderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [40, 60, 40, 50] },
            disorderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [50, 90, 60, 70] },
            hothouse: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [80, 40, 100, 40] }
        },
        tracing: { efProvider: "Defra Scope 3 Factor V4", dataProvider: "Holcim CDP Disclosure 2024" }
    },
    {
        id: "aramco", name: "Saudi Aramco", sector: "Energy", domain: "aramco.com",
        logoUrl: "/logos/aramco.png",
        finScore: 65, impScore: 98, msciScore: 50,
        intValue: 480, intUnit: "gCO2e/kWh Generated", absFootprint: 2000, envHandprint: 5,
        historicalScope: { s1s2: 1200, s3: 1500 }, currentScope: { s1s2: 1000, s3: 3000, cat1: 500 },
        predictiveData: { timeline: ['2024', '2025', '2026', '2027'], capex: [2000, 2100, 2200, 2300], sbti: [2000, 1800, 1600, 1400] },
        scenarios: {
            orderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [60, 80, 50, 40] },
            disorderly: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [70, 100, 60, 70] },
            hothouse: { labels: ['Water', 'Regulatory', 'Physical', 'Market'], data: [100, 50, 100, 20] }
        },
        tracing: { efProvider: "IEA Lifecycle 2023", dataProvider: "Aramco ESG Report 2023" }
    }
];

const CustomDropdown = ({ options, value, onChange, placeholder = "Select..." }: any) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectedOption = options.find((opt: any) => opt.value === value);

    return (
        <div className="relative inline-block w-full min-w-[200px]" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white/80 backdrop-blur-md border border-slate-200 shadow-sm rounded-xl px-4 py-2.5 flex items-center justify-between text-slate-700 font-medium hover:bg-white transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
            >
                <span className="truncate mr-4 text-sm font-semibold font-body">{selectedOption ? selectedOption.label : placeholder}</span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {isOpen && (
                <div className="absolute z-50 mt-2 w-full bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl rounded-xl overflow-hidden right-0">
                    <ul className="py-2">
                        {options.map((opt: any) => (
                            <li 
                                key={opt.value}
                                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                                className={`px-4 py-3 cursor-pointer text-sm font-medium font-body transition-colors hover:bg-slate-100 hover:text-slate-900 ${value === opt.value ? 'bg-slate-50 text-emerald-600' : 'text-slate-600'}`}
                            >
                                {opt.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const CompanyLogo = ({ company }: any) => {
    const [imgError, setImgError] = useState(false);
    return (
        <div className="w-12 h-12 rounded-full bg-white shadow-md border border-slate-100 flex items-center justify-center p-2 overflow-hidden flex-shrink-0">
            {!imgError ? (
                <img 
                    src={company.logoUrl} 
                    alt={`${company.name} logo`} 
                    className="w-full h-full object-contain"
                    onError={() => setImgError(true)}
                />
            ) : (
                <span className="text-xl font-medium text-slate-400 font-heading">{company.name.charAt(0)}</span>
            )}
        </div>
    );
};

const PredictiveLineChart = ({ timeline, capex, sbti, tracingContext }: any) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        if (chartRef.current) chartRef.current.destroy();

        chartRef.current = new Chart(canvasRef.current, {
            type: 'line',
            data: {
                labels: timeline,
                datasets: [
                    { 
                        label: 'Capex Projected', 
                        data: capex,
                        tension: 0.4, 
                        fill: true,
                        backgroundColor: (context) => {
                            const ctx = context.chart.ctx;
                            const gradient = ctx.createLinearGradient(0, 0, 0, context.chart.height);
                            gradient.addColorStop(0, 'rgba(5, 150, 105, 0.15)'); // Emerald top
                            gradient.addColorStop(1, 'rgba(5, 150, 105, 0)');
                            return gradient;
                        },
                        borderWidth: 3,
                        segment: {
                            borderColor: (ctx: any) => {
                                const index = ctx.p0DataIndex;
                                const gap = capex[index] - sbti[index];
                                if (gap <= 0) return '#059669'; // Emerald
                                if (gap > 0 && gap < (sbti[index] * 0.15)) return '#f59e0b'; // Amber
                                return '#f43f5e'; // Rose
                            }
                        }
                    },
                    { 
                        label: '1.5°C SBTi Target', 
                        data: sbti, 
                        borderColor: 'rgba(100, 116, 139, 0.4)', 
                        borderDash: [5, 5], 
                        stepline: 'after', 
                        tension: 0.4, 
                        borderWidth: 2
                    }
                ]
            },
            options: { 
                responsive: true, maintainAspectRatio: false, 
                interaction: { mode: 'index', intersect: false },
                plugins: { 
                    legend: { labels: { color: '#64748b', usePointStyle: true, boxWidth: 8, font: {family: 'Inter'} } },
                    tooltip: {
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#0f172a',
                        bodyColor: '#475569',
                        borderColor: 'rgba(0, 0, 0, 0.05)',
                        borderWidth: 1,
                        padding: 16,
                        cornerRadius: 16,
                        backdropColor: 'blur(10px)',
                        titleFont: {family: 'Poppins', weight: '500'},
                        bodyFont: {family: 'Inter'},
                        callbacks: {
                            afterBody: function() {
                                return `\nRaw Protocol Data\nProvider: ${tracingContext.dataProvider}\nEmission Factor: ${tracingContext.efProvider}`;
                            }
                        }
                    }
                }, 
                scales: { 
                    y: { beginAtZero: false, grid: { display: false }, border: { display: false }, ticks: { color: '#64748b', font: {family: 'Inter'} } },
                    x: { grid: { display: false }, border: { display: false }, ticks: { color: '#64748b', font: {family: 'Inter'} } }
                } 
            }
        });
        return () => { if (chartRef.current) chartRef.current.destroy(); }
    }, [timeline, capex, sbti, tracingContext]);

    return <canvas ref={canvasRef}></canvas>;
};

const ScenarioRadarChart = ({ dataArray, labels, tracingContext }: any) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        if (chartRef.current) chartRef.current.destroy();

        chartRef.current = new Chart(canvasRef.current, {
            type: 'radar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Exposure Index',
                    data: dataArray,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                    pointBackgroundColor: '#2563eb',
                    borderWidth: 2,
                    tension: 0.4 
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                scales: { 
                    r: { 
                        angleLines: { color: 'rgba(0,0,0,0.05)' }, 
                        grid: { color: 'rgba(0,0,0,0.05)' }, 
                        pointLabels: { color: '#64748b', font: { family: 'Inter', size: 11, weight: 'normal' } }, 
                        ticks: { display: false, max: 100 } 
                    } 
                },
                plugins: { 
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#2563eb',
                        bodyColor: '#475569',
                        borderColor: 'rgba(0, 0, 0, 0.05)',
                        borderWidth: 1,
                        padding: 16,
                        cornerRadius: 16,
                        titleFont: {family: 'Poppins', weight: '500'},
                        bodyFont: {family: 'Inter'},
                        callbacks: {
                            afterBody: function() {
                                return `\nTraceable Protocol:\nDataset: NGFS Models\nMapping: ${tracingContext.efProvider}`;
                            }
                        }
                    }
                }
            }
        });
        return () => { if (chartRef.current) chartRef.current.destroy(); }
    }, [dataArray, labels, tracingContext]);

    return <canvas ref={canvasRef}></canvas>;
};

const SankeyDiagram = ({ currentScope }: any) => {
    const data = [
        ['From', 'To', 'Emissions'],
        ['Scope 1 & 2', 'Total Footprint', currentScope.s1s2],
        ['Category 1: Goods', 'Scope 3 Aggregate', currentScope.cat1],
        ['Other Downstream', 'Scope 3 Aggregate', (currentScope.s3 - currentScope.cat1)],
        ['Scope 3 Aggregate', 'Total Footprint', currentScope.s3]
    ];

    const options = {
        sankey: {
            node: {
                colors: ['#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#10b981'],
                nodePadding: 50,
                label: { fontName: 'Inter', fontSize: 13, color: '#1e293b' },
            },
            link: { colorMode: 'gradient', fillOpacity: 0.6 }
        },
        backgroundColor: 'transparent'
    };

    return (
        <GoogleChart
            chartType="Sankey"
            width="100%"
            height="100%"
            data={data}
            options={options}
        />
    );
};

export default function App() {
    const [activeTab, setActiveTab] = useState('materiality');
    const [viewMode, setViewMode] = useState('financial');
    const [activeScenario, setActiveScenario] = useState<{scenario: string}>({scenario: 'orderly'});
    const [selectedCompanyId, setSelectedCompanyId] = useState(MOCK_DATA[0].id);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const isFin = viewMode === 'financial';
    const selectedCompany = MOCK_DATA.find(c => c.id === selectedCompanyId) || MOCK_DATA[0];

    const scenarioOptions = [
        { value: 'orderly', label: 'Orderly Transition' },
        { value: 'disorderly', label: 'Disorderly Transition' },
        { value: 'hothouse', label: 'Hot House World' }
    ];

    const companyOptions = MOCK_DATA.map(c => ({ value: c.id, label: c.name }));

    if (!mounted) return null;

    return (
        <div className="min-h-screen bg-mesh pb-20 relative overflow-hidden text-slate-800 font-body">
            <div className="fixed inset-0 bg-slate-50/60 z-0 pointer-events-none"></div>
            <div className="noise-overlay"></div>
            
            <div className="sticky top-6 z-40 w-full flex justify-center mb-16 px-4">
                <nav className="glass-nav shadow-slate-300/40">
                    <button 
                        onClick={() => setActiveTab('materiality')} 
                        className={`nav-btn ${activeTab === 'materiality' ? 'nav-active' : 'nav-inactive'}`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                        Materiality
                    </button>
                    <button 
                        onClick={() => setActiveTab('predictive')} 
                        className={`nav-btn ${activeTab === 'predictive' ? 'nav-active' : 'nav-inactive'}`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
                        Risk Mapping
                    </button>
                    <button 
                        onClick={() => setActiveTab('valuechain')} 
                        className={`nav-btn ${activeTab === 'valuechain' ? 'nav-active' : 'nav-inactive'}`}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        Value Chain
                    </button>
                </nav>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-12">
                    <div>
                        <h1 className="text-4xl font-medium tracking-tight mb-2 text-slate-900 font-heading"><span className="gradient-text">Climate Index</span> Dashboard</h1>
                        <p className="subtext text-emerald-600">Traceable Transformations Protocol Active</p>
                    </div>
                    
                    <div className="mt-6 md:mt-0 flex flex-col justify-end">
                        <label className="text-[10px] text-slate-500 uppercase tracking-widest pl-2 mb-1.5 font-bold font-body">Scenario Mapping</label>
                        <CustomDropdown 
                            options={scenarioOptions} 
                            value={activeScenario.scenario} 
                            onChange={(val: string) => setActiveScenario({scenario: val})} 
                        />
                    </div>
                </div>

                {activeTab === 'materiality' && (
                    <div className="space-y-10 animate-fade-in">
                        <div className="flex justify-end">
                            <div className="glass-panel p-1.5 flex items-center rounded-xl bg-white/50 border-white/60 shadow-lg">
                                <button onClick={() => setViewMode('financial')} className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${isFin ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Financial</button>
                                <button onClick={() => setViewMode('impact')} className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${!isFin ? 'bg-blue-500/10 text-blue-700 border border-blue-500/20 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Impact</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {MOCK_DATA.map(company => {
                                const scoreDelta = company.finScore - company.msciScore;
                                const isPositive = scoreDelta > 0;
                                return (
                                    <div key={company.id} className="glass-panel p-8 flex flex-col justify-between h-full relative overflow-hidden group border-t-white/90 shadow-2xl hover:-translate-y-2 hover:shadow-emerald-900/10 transition-all duration-300">
                                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] text-slate-900 group-hover:opacity-[0.04] transition-opacity">
                                            <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                                        </div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <h3 className="text-2xl font-medium text-slate-900 mb-1 tracking-tight font-heading">{company.name}</h3>
                                                    <p className="subtext">{company.sector}</p>
                                                </div>
                                                <CompanyLogo company={company} />
                                            </div>
                                            
                                            <div className="flex justify-between items-end mb-3">
                                                <span className="subtext">{isFin ? 'Financial Score' : 'Impact Score'}</span>
                                                <span className={`text-5xl font-medium font-body ${isFin ? 'text-emerald-500' : 'text-blue-500'}`}>{isFin ? company.finScore : company.impScore}</span>
                                            </div>
                                            
                                            {isFin && (
                                                <div className="flex justify-between bg-white/60 rounded-xl p-3 mb-8 border border-white/80 shadow-sm backdrop-blur-sm">
                                                    <span className="subtext text-slate-500 flex items-center">vs MSCI Index ({company.msciScore})</span>
                                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md font-body ${isPositive ? 'bg-emerald-100/50 text-emerald-700 border border-emerald-200' : 'bg-rose-100/50 text-rose-700 border border-rose-200'}`}>
                                                        {isPositive ? '▲ +' : '▼ '}{scoreDelta}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="mt-4 pt-6 border-t border-slate-200/50 relative z-10">
                                            <p className="subtext mb-2 text-slate-400">Physical Carbon Intensity</p>
                                            <div className="flex items-baseline space-x-2">
                                                 <span className="text-3xl font-medium text-slate-800 font-heading">{company.intValue}</span>
                                                 <span className="text-xs font-normal text-emerald-600 uppercase tracking-wide font-body">{company.intUnit}</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="glass-panel p-8 md:p-10 border-t-white/90">
                            <h2 className="text-2xl font-medium tracking-tight mb-8 text-slate-900 font-heading">
                                Footprint vs Handprint Tracker
                            </h2>
                            <div className="space-y-8">
                                {MOCK_DATA.map(company => {
                                    const maxAbs = Math.max(...MOCK_DATA.map(d => d.absFootprint));
                                    const maxHand = Math.max(...MOCK_DATA.map(d => d.envHandprint));
                                    return (
                                        <div key={company.id} className="flex flex-col md:flex-row md:items-center">
                                            <div className="w-48 text-sm text-slate-800 flex items-center gap-3">
                                                <CompanyLogo company={company} />
                                                <span className="truncate font-heading font-medium">{company.name}</span>
                                            </div>
                                            <div className="flex-1 grid grid-cols-2 gap-8 text-xs font-medium tracking-wide border-l border-slate-200/50 pl-6 h-full mt-4 md:mt-0 font-body">
                                                <div className="flex flex-col justify-center">
                                                    <div className="flex justify-between mb-2">
                                                        <span className="subtext">Footprint</span>
                                                        <span className="text-rose-500 font-medium">{company.absFootprint}M</span>
                                                    </div>
                                                    <div className="h-2.5 bg-slate-200/50 w-full rounded-full overflow-hidden shadow-inner border border-white/60">
                                                        <div className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-full bar-anim" style={{width: `${(company.absFootprint/maxAbs)*100}%`}}></div>
                                                    </div>
                                                </div>
                                                <div className="flex flex-col justify-center">
                                                    <div className="flex justify-between mb-2">
                                                        <span className="subtext">Handprint</span>
                                                        <span className="text-emerald-500 font-medium">{company.envHandprint}M</span>
                                                    </div>
                                                    <div className="h-2.5 bg-slate-200/50 w-full rounded-full overflow-hidden shadow-inner border border-white/60">
                                                        <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full bar-anim" style={{width: `${(company.envHandprint/maxHand)*100}%`}}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'predictive' && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-2xl font-medium tracking-tight text-slate-900 font-heading">Predictive Deep Dive</h2>
                            <div className="flex flex-col justify-end">
                                <label className="text-[10px] text-slate-500 uppercase tracking-widest pl-2 mb-1.5 font-bold font-body">Target Company</label>
                                <CustomDropdown 
                                    options={companyOptions} 
                                    value={selectedCompanyId} 
                                    onChange={(val: string) => setSelectedCompanyId(val)} 
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="glass-panel p-8 border-t-white/90 relative">
                                <div className="absolute top-8 right-8 z-20">
                                    <CompanyLogo company={selectedCompany} />
                                </div>
                
                                <h3 className="text-xl font-normal tracking-tight mb-1 text-slate-900 pr-16 border-b-0 font-heading">Predictive Trajectory</h3>
                                <p className="subtext mb-8 normal-case opacity-80">Gap analysis vs SBTi 1.5°C curve</p>
                                <div className="h-72 w-full cursor-crosshair">
                                    <PredictiveLineChart 
                                        timeline={selectedCompany.predictiveData.timeline} 
                                        capex={selectedCompany.predictiveData.capex} 
                                        sbti={selectedCompany.predictiveData.sbti} 
                                        tracingContext={selectedCompany.tracing}
                                    />
                                </div>
                                <div className="flex justify-center mt-6 space-x-6 subtext font-body">
                                     <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 mr-2"></span>Aligned</span>
                                     <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50 mr-2"></span>Opportunity</span>
                                     <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50 mr-2"></span>Risk</span>
                                </div>
                            </div>
                            <div className="glass-panel p-8 border-t-white/90">
                                <h3 className="text-xl font-normal tracking-tight mb-1 text-slate-900 font-heading">Scenario Risk Mapping</h3>
                                <p className="subtext mb-8 normal-case opacity-80">Hazards mapped under <strong className="text-blue-500 uppercase">{activeScenario.scenario}</strong></p>
                                <div className="h-72 w-full pb-6 cursor-crosshair">
                                    <ScenarioRadarChart 
                                        labels={(selectedCompany.scenarios as any)[activeScenario.scenario].labels} 
                                        dataArray={(selectedCompany.scenarios as any)[activeScenario.scenario].data} 
                                        tracingContext={selectedCompany.tracing}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'valuechain' && (
                    <div className="space-y-8 animate-fade-in">
                        {MOCK_DATA.map(company => {
                            const isLeakage = (company.currentScope.s1s2 < company.historicalScope.s1s2) && (company.currentScope.s3 > company.historicalScope.s3);
                            if (!isLeakage) return null;
                            
                            return (
                                <div key={company.id} className="relative overflow-hidden bg-slate-900/95 backdrop-blur-xl border border-rose-500/60 shadow-2xl shadow-rose-500/30 rounded-3xl p-6 flex gap-6 items-center transition-all">
                                    {/* Pulsing Warning Border & Glow */}
                                    <div className="absolute inset-0 border-2 border-rose-500/80 rounded-3xl animate-[pulse_2s_ease-in-out_infinite] pointer-events-none"></div>
                                    <div className="absolute right-0 top-0 w-64 h-64 bg-rose-500/10 blur-3xl mix-blend-screen pointer-events-none"></div>
                                    
                                    {/* Flat-Design SVG Warning Icon */}
                                    <div className="flex-shrink-0 relative z-10 text-rose-500 p-3 bg-rose-500/10 rounded-full border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.3)] flex items-center justify-center">
                                        <div className="absolute inset-0 bg-rose-500/20 rounded-full animate-ping pointer-events-none"></div>
                                        <svg className="w-8 h-8 drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    </div>

                                    {/* Alert Typography Elements */}
                                    <div className="relative z-10">
                                        <h4 className="text-white font-medium mb-1.5 tracking-widest uppercase text-sm font-heading flex items-center gap-2">
                                            <span className="text-rose-500">Sentinel Alert <span className="text-rose-400 opacity-60">|</span> </span> {company.name}
                                        </h4>
                                        <p className="text-slate-300 text-sm leading-relaxed font-body max-w-4xl">
                                            Direct operations (Scope 1+2) decreased, but Value Chain (Scope 3) emissions aggressively spiked. <strong className="text-white">Potential structural footprint outsourcing detected</strong> mapped to high probability of internal greenwashing.
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                        
                        <div className="glass-panel p-8 md:p-10 border-t-white/90">
                            <h3 className="text-2xl font-medium tracking-tight mb-2 text-slate-900 font-heading">Product Lifecycle & Emission Flows</h3>
                            <p className="subtext mb-12 normal-case opacity-80">Visualizing structural accumulations of Scope 1, 2, and 3.</p>
                            
                            <div className="space-y-20">
                                {MOCK_DATA.map(company => (
                                    <div key={company.id} className="border-b border-slate-200/50 pb-16 last:border-0 last:pb-0">
                                        <div className="mb-6 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <CompanyLogo company={company} />
                                                <h4 className="font-medium text-slate-900 text-2xl tracking-tight font-heading">{company.name}</h4>
                                            </div>
                                            <span className="subtext text-blue-600 bg-blue-50/80 px-4 py-1.5 rounded-full border border-blue-200/50">Protocol: {company.tracing.dataProvider}</span>
                                        </div>
                                        <div className="h-[320px] w-full max-w-5xl mx-auto cursor-crosshair">
                                            <SankeyDiagram currentScope={company.currentScope} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
