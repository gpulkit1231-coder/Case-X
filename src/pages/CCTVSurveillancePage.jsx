import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useRef } from 'react';
import { useCase } from '../context/CaseContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Camera, Crosshair, Search, Video, StopCircle, Upload } from 'lucide-react';
export const CCTVSurveillancePage = () => {
    const { selectedCase, captureCCTVClue, addCCTVFeed, updateCCTVFeed } = useCase();
    const [selectedFeedId, setSelectedFeedId] = useState('');
    const [isPlaying, setIsPlaying] = useState(true);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [filterMode, setFilterMode] = useState('STANDARD');
    const [cameraQuery, setCameraQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [cameraNameInput, setCameraNameInput] = useState('');
    const [cameraLocationInput, setCameraLocationInput] = useState('');
    const [streamUrlInput, setStreamUrlInput] = useState('');
    const [streamError, setStreamError] = useState('');
    const [localStream, setLocalStream] = useState(null);
    const [localArchiveUrl, setLocalArchiveUrl] = useState('');
    const [localArchiveName, setLocalArchiveName] = useState('');
    const videoRef = useRef(null);
    const localStreamRef = useRef(null);
    const localArchiveUrlRef = useRef('');
    useEffect(() => {
        if (selectedCase && !selectedCase.cctvFeeds.some(feed => feed.id === selectedFeedId)) {
            setSelectedFeedId(selectedCase.cctvFeeds[0]?.id || '');
        }
    }, [selectedCase, selectedFeedId]);
    const activeFeed = selectedCase?.cctvFeeds.find((f) => f.id === selectedFeedId) || selectedCase?.cctvFeeds[0];
    const safeStreamUrl = (() => {
        if (!activeFeed?.streamUrl)
            return '';
        try {
            const url = new URL(activeFeed.streamUrl);
            return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.toString() : '';
        }
        catch {
            return '';
        }
    })();
    const hasVideoSource = Boolean(safeStreamUrl || localArchiveUrl || localStream);
    useEffect(() => {
        const video = videoRef.current;
        if (!video)
            return;
        video.srcObject = localStream;
        if (!localStream && video.src !== (localArchiveUrl || safeStreamUrl))
            video.src = localArchiveUrl || safeStreamUrl;
        video.playbackRate = playbackSpeed;
        if (!hasVideoSource) {
            video.pause();
            video.srcObject = null;
            video.removeAttribute('src');
            video.load();
            return;
        }
        if (isPlaying)
            void video.play().catch(() => setIsPlaying(false));
        else
            video.pause();
    }, [safeStreamUrl, localArchiveUrl, localStream, hasVideoSource, isPlaying, playbackSpeed]);
    useEffect(() => () => {
        localStreamRef.current?.getTracks().forEach(track => track.stop());
        if (localArchiveUrlRef.current)
            URL.revokeObjectURL(localArchiveUrlRef.current);
    }, []);
    if (!selectedCase) {
        return _jsx("div", { className: "p-8 text-center font-mono text-cyan-400", children: "NO CASE SELECTED" });
    }
    const stopLocalSource = () => {
        localStreamRef.current?.getTracks().forEach(track => track.stop());
        localStreamRef.current = null;
        setLocalStream(null);
        if (localArchiveUrlRef.current)
            URL.revokeObjectURL(localArchiveUrlRef.current);
        localArchiveUrlRef.current = '';
        setLocalArchiveUrl('');
        setLocalArchiveName('');
        setIsPlaying(false);
    };
    const startDeviceCamera = async () => {
        setStreamError('');
        stopLocalSource();
        try {
            if (!navigator.mediaDevices?.getUserMedia)
                throw new Error('Live device camera access is unavailable in this browser or page context.');
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            localStreamRef.current = stream;
            setLocalStream(stream);
            setIsPlaying(true);
        }
        catch (error) {
            setStreamError(error instanceof Error ? error.message : 'Camera permission was denied or the device camera is unavailable.');
        }
    };
    const handleArchiveUpload = (event) => {
        const file = event.target.files?.[0];
        if (!file)
            return;
        if (!file.type.startsWith('video/')) {
            setStreamError('Choose a supported video recording file.');
            event.target.value = '';
            return;
        }
        stopLocalSource();
        const objectUrl = URL.createObjectURL(file);
        localArchiveUrlRef.current = objectUrl;
        setLocalArchiveUrl(objectUrl);
        setLocalArchiveName(file.name);
        setIsPlaying(true);
        setStreamError('');
        event.target.value = '';
    };
    const visibleFeeds = selectedCase.cctvFeeds.filter(feed => {
        const query = cameraQuery.trim().toLowerCase();
        const matchesQuery = !query || [feed.id, feed.camCode, feed.cameraName, feed.location, feed.locationName].some(value => value?.toLowerCase().includes(query));
        const matchesStatus = statusFilter === 'ALL' || (feed.status || 'ARCHIVED') === statusFilter;
        return matchesQuery && matchesStatus;
    });
    const handleCaptureSnapshot = () => {
        if (!activeFeed || !hasVideoSource || !videoRef.current || videoRef.current.readyState < 2)
            return;
        const video = videoRef.current;
        try {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
            updateCCTVFeed(selectedCase.id, activeFeed.id, { snapshotUrl: canvas.toDataURL('image/jpeg', 0.82), clueCaptured: true });
            captureCCTVClue(activeFeed.id);
        }
        catch {
            setStreamError('The stream host blocks browser snapshots (CORS). Playback still works; enable same-origin/CORS access to capture frames.');
        }
    };
    const handleAddCamera = (event) => {
        event.preventDefault();
        if (!cameraNameInput.trim() || !cameraLocationInput.trim())
            return;
        let streamUrl;
        try {
            const parsed = new URL(streamUrlInput.trim());
            if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password)
                throw new Error('Use an authorized HTTP(S) video URL without embedded credentials.');
            streamUrl = parsed.toString();
        }
        catch (error) {
            setStreamError(error instanceof Error ? error.message : 'Enter a valid HTTP(S) video URL.');
            return;
        }
        const nextIndex = selectedCase.cctvFeeds.length + 1;
        stopLocalSource();
        const newFeedId = addCCTVFeed(selectedCase.id, {
            camCode: `CAM-${String(nextIndex).padStart(2, '0')}`,
            cameraName: cameraNameInput.trim(),
            location: cameraLocationInput.trim(),
            locationName: cameraLocationInput.trim(),
            streamUrl,
            timestamp: new Date().toISOString(),
            recordedTime: 'Live browser stream',
            resolution: 'Source dependent',
            details: 'Authorized browser-playable camera stream configured by the investigator.',
            status: 'ONLINE',
            anomalyDetected: false,
            playbackDuration: 0
        });
        setCameraNameInput('');
        setCameraLocationInput('');
        setStreamUrlInput('');
        setStreamError('');
        setStatusFilter('ALL');
        setCameraQuery('');
        setSelectedFeedId(newFeedId);
        setIsPlaying(true);
    };
    return (_jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-cyan-500/20", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-rose-500 animate-ping" }), _jsxs("span", { className: "text-xs font-mono text-rose-400 uppercase tracking-widest font-bold", children: ["AUTHORIZED CAMERA ARCHIVE // #", selectedCase.id] })] }), _jsx("h1", { className: "text-2xl sm:text-3xl font-bold font-hud text-white", children: "CCTV ARCHIVE & SURVEILLANCE FEEDS" }), _jsx("p", { className: "text-xs font-mono text-slate-400 mt-0.5", children: "Play an authorized network feed, open a local recording, or preview this device camera. Network cameras must provide a browser-playable HTTP(S) source; RTSP needs a relay." })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("label", { className: "flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-[10px] font-mono text-slate-400", children: ["FILTER", _jsxs("select", { value: filterMode, onChange: event => setFilterMode(event.target.value), className: "bg-transparent text-cyan-300 outline-none", children: [_jsx("option", { value: "STANDARD", children: "Standard" }), _jsx("option", { value: "NIGHT_VISION", children: "Night vision" }), _jsx("option", { value: "THERMAL", children: "Thermal" })] })] }), _jsxs("label", { className: "flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-[10px] font-mono text-slate-400", children: ["SPEED", _jsx("select", { value: playbackSpeed, onChange: event => setPlaybackSpeed(Number(event.target.value)), className: "bg-transparent text-cyan-300 outline-none", children: [0.5, 1, 1.5, 2].map(speed => _jsxs("option", { value: speed, children: [speed, "\u00D7"] }, speed)) })] }), _jsx(Button, { variant: "outline", size: "sm", onClick: handleCaptureSnapshot, disabled: !hasVideoSource, icon: _jsx(Camera, { className: "w-4 h-4 text-cyan-400" }), children: "CAPTURE CLUE FRAME" })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-4 gap-6", children: [_jsx("div", { className: "lg:col-span-3 space-y-4", children: _jsxs("div", { className: "relative w-full h-[400px] sm:h-[480px] bg-black rounded-2xl border border-cyan-500/30 overflow-hidden shadow-2xl flex flex-col justify-between p-4 select-none", children: [_jsx("div", { className: `absolute inset-0 pointer-events-none z-10 transition-all ${filterMode === 'NIGHT_VISION'
                                        ? 'bg-emerald-950/60 mix-blend-color-dodge'
                                        : filterMode === 'THERMAL'
                                            ? 'bg-rose-950/60 mix-blend-color-dodge'
                                            : 'scanline'}` }), _jsx("div", { className: "absolute inset-0 forensic-grid opacity-30 pointer-events-none" }), _jsxs("div", { className: "relative z-20 flex items-center justify-between text-xs font-mono text-slate-300", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-amber-400" }), _jsxs("span", { className: "font-bold text-white font-hud tracking-wider uppercase", children: [localStream ? 'LOCAL DEVICE CAMERA' : activeFeed?.cameraName, " [", activeFeed?.location, "]"] }), _jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-400", children: activeFeed?.resolution })] }), _jsxs("div", { className: "flex items-center gap-3 text-[11px]", children: [_jsxs("span", { className: "text-cyan-400 font-bold", children: [localStream ? 'THIS DEVICE CAMERA' : localArchiveUrl ? `LOCAL RECORDING · ${localArchiveName}` : safeStreamUrl ? 'CONNECTED NETWORK STREAM' : 'NO VIDEO SOURCE', " // ", activeFeed?.timestamp || selectedCase.incidentDate] }), _jsx("span", { className: "text-slate-400", children: isPlaying && hasVideoSource ? 'PLAYING' : 'PAUSED' })] })] }), hasVideoSource ? (_jsx("div", { className: "relative z-0 flex-1 min-h-0 flex items-center justify-center bg-black", children: _jsx("video", { ref: videoRef, src: localStream ? undefined : localArchiveUrl || safeStreamUrl, controls: true, playsInline: true, className: "max-h-full max-w-full w-full h-full object-contain", onPlay: () => setIsPlaying(true), onPause: () => setIsPlaying(false), onError: () => { setStreamError('This source could not be played. Check the video codec, URL, network access, and CORS policy.'); if (safeStreamUrl && activeFeed)
                                            updateCCTVFeed(selectedCase.id, activeFeed.id, { status: 'CORRUPTED' }); } }) })) : (_jsx("div", { className: "relative z-0 flex-1 flex items-center justify-center", children: _jsxs("div", { className: "text-center space-y-3", children: [_jsxs("div", { className: "relative inline-block", children: [_jsx("div", { className: "w-24 h-24 rounded-full border border-slate-700 flex items-center justify-center text-slate-500", children: _jsx(Crosshair, { className: "w-12 h-12" }) }), activeFeed?.anomalyDetected && (_jsx("div", { className: "absolute -top-3 -right-6 px-2 py-0.5 rounded bg-rose-950 border border-rose-500 text-rose-300 text-[10px] font-mono font-bold animate-bounce", children: "ANOMALY DETECTED" }))] }), _jsxs("div", { className: "max-w-md mx-auto p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300", children: [_jsx("p", { className: "font-bold text-white mb-1", children: "NO VIDEO SOURCE SELECTED" }), _jsx("p", { className: "text-slate-300", children: "Choose a network camera, open a video archive, or start this device\u2019s camera preview. Unconfigured camera metadata has no footage." })] })] }) })), streamError && _jsx("p", { role: "alert", className: "relative z-20 text-xs text-rose-300 bg-rose-950/80 px-3 py-2 rounded-lg", children: streamError })] }) }), _jsxs("div", { className: "space-y-3", children: [_jsxs("h4", { className: "text-xs font-mono text-cyan-400 uppercase font-bold tracking-wider", children: ["AVAILABLE OPTICAL CHANNELS (", selectedCase.cctvFeeds.length, ")"] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("form", { onSubmit: handleAddCamera, className: "space-y-2 p-3 rounded-xl border border-cyan-500/20 bg-cyan-950/10", children: [_jsx("p", { className: "text-[10px] font-mono font-bold text-cyan-300 uppercase", children: "Local camera & recording" }), _jsx(Button, { type: "button", size: "sm", variant: "outline", onClick: startDeviceCamera, icon: _jsx(Video, { className: "w-3.5 h-3.5" }), className: "w-full", children: "USE THIS DEVICE CAMERA" }), hasVideoSource && _jsx(Button, { type: "button", size: "sm", variant: "ghost", onClick: stopLocalSource, icon: _jsx(StopCircle, { className: "w-3.5 h-3.5" }), className: "w-full", children: "STOP LOCAL PLAYBACK" }), _jsxs("label", { className: "flex items-center justify-center gap-2 w-full rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/50 cursor-pointer", children: [_jsx(Upload, { className: "w-3.5 h-3.5" }), " OPEN VIDEO RECORDING", _jsx("input", { type: "file", accept: "video/*", onChange: handleArchiveUpload, className: "sr-only" })] }), localArchiveName && _jsxs("p", { className: "text-[10px] text-slate-500 truncate", children: ["Loaded locally: ", localArchiveName, " (not uploaded)"] }), _jsx("p", { className: "text-[9px] leading-relaxed text-slate-500", children: "Device camera permissions are requested by the browser. Local recordings stay in this browser session." }), _jsx("p", { className: "pt-2 border-t border-white/5 text-[10px] font-mono font-bold text-cyan-300 uppercase", children: "Network camera stream" }), _jsx("input", { required: true, value: cameraNameInput, onChange: event => setCameraNameInput(event.target.value), placeholder: "Camera name", "aria-label": "Camera name", className: "w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-white" }), _jsx("input", { required: true, value: cameraLocationInput, onChange: event => setCameraLocationInput(event.target.value), placeholder: "Location", "aria-label": "Camera location", className: "w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-white" }), _jsx("input", { required: true, type: "url", value: streamUrlInput, onChange: event => setStreamUrlInput(event.target.value), placeholder: "https://authorized-host/camera.mp4", "aria-label": "Authorized camera stream URL", className: "w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-white" }), streamError && _jsx("p", { className: "text-[10px] text-rose-300", children: streamError }), _jsx(Button, { type: "submit", size: "sm", variant: "outline", className: "w-full", children: "CONNECT STREAM" })] }), _jsxs("label", { className: "relative block", children: [_jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" }), _jsx("input", { value: cameraQuery, onChange: event => setCameraQuery(event.target.value), placeholder: "Search camera or location", "aria-label": "Search cameras", className: "w-full rounded-lg bg-black/30 border border-white/10 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400" })] }), _jsxs("select", { value: statusFilter, onChange: event => setStatusFilter(event.target.value), "aria-label": "Filter cameras by status", className: "w-full rounded-lg bg-[#0a0f1d] border border-white/10 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "ALL", children: "All camera statuses" }), _jsx("option", { value: "ONLINE", children: "Online" }), _jsx("option", { value: "INTERFERENCE", children: "Interference" }), _jsx("option", { value: "ARCHIVED", children: "Archived / simulated" }), _jsx("option", { value: "CORRUPTED", children: "Corrupted" })] })] }), _jsx("div", { className: "space-y-3", children: visibleFeeds.length === 0 ? _jsx("div", { className: "rounded-xl border border-white/10 p-4 text-xs text-slate-500", children: "No cameras match these filters." }) : visibleFeeds.map((feed) => {
                                    const isSelected = feed.id === selectedFeedId;
                                    return (_jsxs("button", { type: "button", onClick: () => { stopLocalSource(); setSelectedFeedId(feed.id); setStreamError(''); setIsPlaying(true); }, className: `p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${isSelected
                                            ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                                            : 'bg-[#090d16]/90 border-slate-800/80 hover:border-cyan-500/40'}`, children: [_jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [_jsx("span", { className: "text-xs font-bold font-hud text-white", children: feed.cameraName }), feed.anomalyDetected && (_jsx(Badge, { variant: "red", size: "sm", children: "ALERT" }))] }), _jsx("p", { className: "text-[11px] font-mono text-cyan-400 truncate", children: feed.location }), _jsxs("p", { className: "text-[9px] font-mono uppercase tracking-wider text-slate-500 mt-1", children: [feed.camCode || feed.id, " \u00B7 ", feed.streamUrl ? (feed.status || 'ONLINE') : 'NO VIDEO SOURCE'] }), _jsx("p", { className: "text-[10px] font-mono text-slate-400 mt-1 line-clamp-2", children: feed.details })] }, feed.id));
                                }) })] })] })] }));
};
