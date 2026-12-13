import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useState, useEffect, useCallback } from 'react';
import { intelligenceApi } from '../services/intelligenceApi';
import { weatherApi, PRESET_INVESTIGATION_LOCATIONS } from '../services/weatherApi';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { SkeletonLoader } from '../components/ui/SkeletonLoader';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { Globe, CloudSun, Wind, Droplets, Thermometer, RefreshCw, Search, ArrowRight, Database, Compass } from 'lucide-react';
export const Intelligence = () => {
    // Weather API State
    const [selectedLocation, setSelectedLocation] = useState(PRESET_INVESTIGATION_LOCATIONS[0]);
    const [weatherData, setWeatherData] = useState(null);
    const [weatherLoading, setWeatherLoading] = useState(true);
    const [weatherError, setWeatherError] = useState(null);
    // Intelligence Records State
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isRetrying, setIsRetrying] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    // Filtering, Search, Pagination
    const [rawSearch, setRawSearch] = useState('');
    const debouncedSearch = useDebounce(rawSearch, 300);
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(6);
    // Detail Modal
    const [selectedRecord, setSelectedRecord] = useState(null);
    // Fetch Weather
    const fetchWeather = useCallback(async () => {
        setWeatherLoading(true);
        setWeatherError(null);
        try {
            const data = await weatherApi.getCurrentWeather(selectedLocation.latitude, selectedLocation.longitude, selectedLocation.name);
            setWeatherData(data);
        }
        catch (err) {
            setWeatherError(err.message || 'Failed to fetch meteorological data from Open-Meteo.');
        }
        finally {
            setWeatherLoading(false);
        }
    }, [selectedLocation]);
    useEffect(() => {
        fetchWeather();
    }, [fetchWeather]);
    // Fetch Intelligence Records
    const fetchRecords = useCallback(async (isRetry = false) => {
        setLoading(true);
        setError(null);
        setIsRetrying(isRetry);
        try {
            const data = await intelligenceApi.getRecords(30);
            setRecords(data);
            setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }
        catch (err) {
            setError(err.message || 'Failed to fetch intelligence records from external REST endpoint.');
        }
        finally {
            setLoading(false);
            setIsRetrying(false);
        }
    }, []);
    useEffect(() => {
        fetchRecords(false);
    }, [fetchRecords]);
    // Filtered Records
    const filteredRecords = records.filter(r => {
        const q = debouncedSearch.trim().toLowerCase();
        const matchesSearch = !q ||
            r.title.toLowerCase().includes(q) ||
            r.body.toLowerCase().includes(q) ||
            (r.category && r.category.toLowerCase().includes(q));
        const matchesCat = categoryFilter === 'ALL' || r.category === categoryFilter;
        return matchesSearch && matchesCat;
    });
    const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
    const paginatedRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    // Categories list
    const categories = Array.from(new Set(records.map(r => r.category).filter(Boolean)));
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 font-mono animate-in fade-in duration-200", children: [_jsx(Modal, { isOpen: Boolean(selectedRecord), onClose: () => setSelectedRecord(null), title: selectedRecord ? `EXTERNAL INTEL RECORD #${selectedRecord.id}` : 'RECORD DETAILS', children: selectedRecord && (_jsxs("div", { className: "space-y-4 text-xs", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsx("span", { className: "text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30", children: selectedRecord.category }), _jsxs("span", { className: "text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-slate-300", children: ["SOURCE: ", selectedRecord.source] }), _jsxs("span", { className: "text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30", children: ["RELIABILITY: ", selectedRecord.reliability, "%"] })] }), _jsx("h3", { className: "font-hud font-bold text-sm text-white tracking-wide", children: selectedRecord.title }), _jsxs("div", { className: "p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2", children: [_jsx("span", { className: "text-[10px] text-slate-500 block font-bold uppercase", children: "DECRYPTED TELEMETRY PAYLOAD" }), _jsx("p", { className: "text-slate-200 leading-relaxed text-xs whitespace-pre-line", children: selectedRecord.body })] }), _jsxs("div", { className: "p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]", children: [_jsx("span", { className: "font-bold block mb-0.5", children: "REST API SIMULATION DISCLOSURE" }), "This record was retrieved via real HTTP GET request from JSONPlaceholder demonstration API and enriched with investigation metadata."] }), _jsx("div", { className: "flex justify-end pt-2", children: _jsx(Button, { variant: "secondary", size: "sm", onClick: () => setSelectedRecord(null), children: "CLOSE" }) })] })) }), _jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Globe, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { className: "text-[10px] font-bold text-cyan-400 uppercase tracking-widest", children: "REST API INTEGRATION LAYER" })] }), _jsx("h1", { className: "font-hud font-bold text-2xl text-white tracking-wide", children: "EXTERNAL INTELLIGENCE & METEOROLOGICAL TELEMETRY" }), _jsx("p", { className: "text-xs text-slate-400", children: "Demonstrating live REST API integration, Open-Meteo real weather data, debounced querying, and asynchronous state handling." })] }), _jsx("div", { className: "flex items-center gap-2.5", children: _jsx(Button, { variant: "secondary", size: "sm", onClick: () => {
                                fetchWeather();
                                fetchRecords(true);
                            }, disabled: loading || weatherLoading || isRetrying, icon: _jsx(RefreshCw, { className: `w-3.5 h-3.5 text-cyan-400 ${isRetrying || loading ? 'animate-spin' : ''}` }), className: "text-xs", children: isRetrying ? 'FETCHING...' : 'SYNC REMOTE APIS' }) })] }), _jsxs("div", { className: "rounded-2xl bg-slate-900/80 border border-cyan-500/30 p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]", children: _jsx(CloudSun, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("h2", { className: "font-hud font-bold text-sm sm:text-base text-white tracking-wider", children: "ATMOSPHERIC & ENVIRONMENTAL CONDITIONS" }), _jsx("span", { className: "text-[9px] font-bold px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-400/30", children: "OPEN-METEO API" })] }), _jsx("p", { className: "text-[11px] text-slate-400", children: "Real environmental metrics for crime scene forensic reconstruction and atmospheric trace behavior." })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Compass, { className: "w-4 h-4 text-cyan-400 shrink-0" }), _jsx("select", { value: selectedLocation.id, onChange: e => {
                                            const target = PRESET_INVESTIGATION_LOCATIONS.find(l => l.id === e.target.value);
                                            if (target)
                                                setSelectedLocation(target);
                                        }, className: "bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-white text-xs outline-none focus:border-cyan-400 cursor-pointer", children: PRESET_INVESTIGATION_LOCATIONS.map(loc => (_jsx("option", { value: loc.id, children: loc.name }, loc.id))) })] })] }), weatherLoading ? (_jsx("div", { className: "py-8", children: _jsx(LoadingSpinner, { label: "CONNECTING TO OPEN-METEO WEATHER RADAR...", size: "sm" }) })) : weatherError ? (_jsx("div", { className: "pt-4", children: _jsx(ErrorState, { title: "METEOROLOGICAL SENSOR ERROR", message: weatherError, onRetry: fetchWeather }) })) : weatherData ? (_jsxs("div", { className: "pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs", children: [_jsxs("div", { className: "p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-1", children: [_jsxs("span", { className: "text-slate-500 text-[10px] block flex items-center gap-1.5", children: [_jsx(Thermometer, { className: "w-3.5 h-3.5 text-cyan-400" }), " AMBIENT TEMPERATURE"] }), _jsxs("span", { className: "text-white font-bold text-lg block", children: [weatherData.temperature, "\u00B0C"] }), _jsxs("span", { className: "text-[10px] text-slate-400 block", children: ["Feels like ", weatherData.apparentTemperature, "\u00B0C"] })] }), _jsxs("div", { className: "p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-1", children: [_jsxs("span", { className: "text-slate-500 text-[10px] block flex items-center gap-1.5", children: [_jsx(CloudSun, { className: "w-3.5 h-3.5 text-amber-400" }), " ATMOSPHERIC CONDITION"] }), _jsx("span", { className: "text-white font-bold text-xs block leading-tight line-clamp-1 mt-1", children: weatherData.conditionText }), _jsxs("span", { className: "text-[10px] text-slate-400 block", children: ["WMO Code: ", weatherData.weatherCode] })] }), _jsxs("div", { className: "p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-1", children: [_jsxs("span", { className: "text-slate-500 text-[10px] block flex items-center gap-1.5", children: [_jsx(Droplets, { className: "w-3.5 h-3.5 text-cyan-400" }), " RELATIVE HUMIDITY"] }), _jsxs("span", { className: "text-white font-bold text-lg block", children: [weatherData.relativeHumidity, "%"] }), _jsx("span", { className: "text-[10px] text-slate-400 block", children: weatherData.relativeHumidity > 70 ? 'High trace evaporation' : 'Stable surface friction' })] }), _jsxs("div", { className: "p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-1", children: [_jsxs("span", { className: "text-slate-500 text-[10px] block flex items-center gap-1.5", children: [_jsx(Wind, { className: "w-3.5 h-3.5 text-emerald-400" }), " WIND VELOCITY"] }), _jsxs("span", { className: "text-white font-bold text-lg block", children: [weatherData.windSpeed, " km/h"] }), _jsxs("span", { className: "text-[10px] text-slate-400 block", children: ["Updated: ", weatherData.time] })] })] })) : null] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("h2", { className: "font-hud font-bold text-base text-white tracking-wider flex items-center gap-2", children: [_jsx(Database, { className: "w-4 h-4 text-cyan-400" }), _jsx("span", { children: "EXTERNAL INTELLIGENCE RECORDS" })] }), _jsxs("span", { className: "text-[11px] text-slate-500", children: ["Fetched via REST GET from JSONPlaceholder demonstration endpoint (", filteredRecords.length, " records available)"] })] }), lastUpdated && (_jsxs("span", { className: "text-[10px] text-slate-500", children: ["LAST SYNCED: ", lastUpdated] }))] }), _jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs", children: [_jsxs("div", { className: "flex-1 w-full sm:w-auto relative", children: [_jsx(Search, { className: "w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), _jsx("input", { type: "text", value: rawSearch, onChange: e => {
                                            setRawSearch(e.target.value);
                                            setCurrentPage(1);
                                        }, placeholder: "Debounced search across external intelligence records...", className: "w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-white text-xs outline-none focus:border-cyan-400" })] }), _jsx("div", { className: "flex items-center gap-2 w-full sm:w-auto", children: _jsxs("select", { value: categoryFilter, onChange: e => {
                                        setCategoryFilter(e.target.value);
                                        setCurrentPage(1);
                                    }, className: "bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-cyan-400 cursor-pointer", children: [_jsx("option", { value: "ALL", children: "ALL CATEGORIES" }), categories.map(c => (_jsx("option", { value: c, children: c }, c)))] }) })] }), loading ? (_jsx(SkeletonLoader, { count: 6, type: "card" })) : error ? (_jsx(ErrorState, { title: "REST API COMMUNICATION FAILED", message: error, onRetry: () => fetchRecords(true), isRetrying: isRetrying })) : filteredRecords.length === 0 ? (_jsx(EmptyState, { icon: _jsx(Search, { className: "w-8 h-8 text-slate-500" }), title: "NO MATCHING INTELLIGENCE BULLETINS", description: `Zero records match search query "${rawSearch}".`, actionLabel: "CLEAR FILTER", onAction: () => {
                            setRawSearch('');
                            setCategoryFilter('ALL');
                        } })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: paginatedRecords.map(item => (_jsxs("div", { className: "p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-cyan-400/40 transition-all flex flex-col justify-between group", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between text-[10px]", children: [_jsxs("span", { className: "font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-400/30", children: ["RECORD #", item.id] }), _jsx("span", { className: "font-bold px-2 py-0.5 rounded bg-white/5 text-slate-400", children: item.category })] }), _jsx("h3", { className: "font-hud font-bold text-xs text-white group-hover:text-cyan-300 line-clamp-2 leading-snug", children: item.title }), _jsx("p", { className: "text-xs text-slate-400 line-clamp-3 leading-relaxed", children: item.body })] }), _jsxs("div", { className: "pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-[11px]", children: [_jsxs("span", { className: "text-emerald-400 font-bold", children: [item.reliability, "% CERTITUDE"] }), _jsxs("button", { onClick: () => setSelectedRecord(item), className: "flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer", children: [_jsx("span", { children: "VIEW DETAILS" }), _jsx(ArrowRight, { className: "w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" })] })] })] }, item.id))) }), _jsx(Pagination, { currentPage: currentPage, totalPages: totalPages, onPageChange: p => setCurrentPage(p), pageSize: pageSize, onPageSizeChange: sz => {
                                    setPageSize(sz);
                                    setCurrentPage(1);
                                }, totalItems: filteredRecords.length })] }))] })] }));
};
