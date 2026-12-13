import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { CheckSquare, Plus, Calendar, User, AlertTriangle, FolderOpen, Filter, Trash2, Edit2, List, Columns } from 'lucide-react';
import { useCase } from '../context/CaseContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
export const TaskBoardPage = () => {
    const { cases, tasks, selectedCaseId, addTask, updateTask, deleteTask, updateTaskStatus } = useCase();
    const [selectedCaseFilter, setSelectedCaseFilter] = useState('ALL');
    const [selectedPriorityFilter, setSelectedPriorityFilter] = useState('ALL');
    const [viewMode, setViewMode] = useState('KANBAN');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    // Form State
    const [taskTitle, setTaskTitle] = useState('');
    const [taskDescription, setTaskDescription] = useState('');
    const [taskCaseId, setTaskCaseId] = useState(selectedCaseId || 'NY-2026-0884');
    const [taskPriority, setTaskPriority] = useState('HIGH');
    const [taskDueDate, setTaskDueDate] = useState(new Date().toISOString().split('T')[0]);
    const [taskAssignedTo, setTaskAssignedTo] = useState('Det. Pulkit Gupta');
    const filteredTasks = tasks.filter(t => {
        if (selectedCaseFilter !== 'ALL' && t.caseId !== selectedCaseFilter)
            return false;
        if (selectedPriorityFilter !== 'ALL' && t.priority !== selectedPriorityFilter)
            return false;
        return true;
    });
    const todoTasks = filteredTasks.filter(t => t.status === 'TODO');
    const inProgressTasks = filteredTasks.filter(t => t.status === 'IN_PROGRESS');
    const completedTasks = filteredTasks.filter(t => t.status === 'COMPLETED');
    const isOverdue = (dueDate, status) => {
        if (status === 'COMPLETED')
            return false;
        const due = new Date(dueDate);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return due < now;
    };
    const handleOpenCreateModal = () => {
        setEditingTask(null);
        setTaskTitle('');
        setTaskDescription('');
        setTaskCaseId(selectedCaseId || 'NY-2026-0884');
        setTaskPriority('HIGH');
        setTaskDueDate(new Date().toISOString().split('T')[0]);
        setTaskAssignedTo('Det. Pulkit Gupta');
        setIsModalOpen(true);
    };
    const handleOpenEditModal = (task) => {
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskDescription(task.description);
        setTaskCaseId(task.caseId);
        setTaskPriority(task.priority);
        setTaskDueDate(task.dueDate);
        setTaskAssignedTo(task.assignedTo || 'Det. Pulkit Gupta');
        setIsModalOpen(true);
    };
    const handleSaveTask = async (e) => {
        e.preventDefault();
        if (!taskTitle.trim())
            return;
        if (editingTask) {
            const saved = await updateTask({
                ...editingTask,
                title: taskTitle.trim(),
                description: taskDescription.trim(),
                caseId: taskCaseId,
                priority: taskPriority,
                dueDate: taskDueDate,
                assignedTo: taskAssignedTo
            });
            if (!saved) return;
        }
        else {
            const created = await addTask({
                title: taskTitle.trim(),
                description: taskDescription.trim(),
                caseId: taskCaseId,
                priority: taskPriority,
                dueDate: taskDueDate,
                status: 'TODO',
                assignedTo: taskAssignedTo
            });
            if (!created) return;
        }
        setIsModalOpen(false);
    };
    const priorityColors = {
        CRITICAL: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
        HIGH: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        MEDIUM: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
        LOW: 'bg-slate-500/10 text-slate-400 border-slate-500/30'
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1", children: [_jsx(CheckSquare, { className: "w-4 h-4" }), _jsx("span", { children: "OPERATIONAL TASK BOARD" })] }), _jsx("h1", { className: "text-2xl font-bold font-hud text-white tracking-wide", children: "INVESTIGATION TASK FORCE" }), _jsx("p", { className: "text-xs text-slate-400 font-mono", children: "Track operational leads, lab subpoenas, witness interrogations, and suspect surveillance." })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex items-center bg-white/5 border border-white/10 rounded-xl p-1", children: [_jsx("button", { onClick: () => setViewMode('KANBAN'), className: `p-1.5 rounded-lg text-xs font-mono transition-all ${viewMode === 'KANBAN'
                                            ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                                            : 'text-slate-400 hover:text-white'}`, title: "Kanban Board View", children: _jsx(Columns, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => setViewMode('LIST'), className: `p-1.5 rounded-lg text-xs font-mono transition-all ${viewMode === 'LIST'
                                            ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                                            : 'text-slate-400 hover:text-white'}`, title: "List View", children: _jsx(List, { className: "w-4 h-4" }) })] }), _jsx(Button, { variant: "primary", size: "sm", onClick: handleOpenCreateModal, icon: _jsx(Plus, { className: "w-4 h-4" }), children: "CREATE TASK" })] })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 p-3 bg-white/[0.02] border border-white/10 rounded-xl text-xs font-mono", children: [_jsxs("div", { className: "flex items-center gap-3 flex-wrap", children: [_jsxs("div", { className: "flex items-center gap-1.5 text-slate-400", children: [_jsx(Filter, { className: "w-3.5 h-3.5 text-cyan-400" }), _jsx("span", { children: "CASE:" }), _jsxs("select", { value: selectedCaseFilter, onChange: e => setSelectedCaseFilter(e.target.value), className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none", children: [_jsxs("option", { value: "ALL", children: ["ALL CASES (", tasks.length, ")"] }), cases.map(c => (_jsxs("option", { value: c.id, children: [c.id, " - ", c.title.substring(0, 24), "..."] }, c.id)))] })] }), _jsxs("div", { className: "flex items-center gap-1.5 text-slate-400", children: [_jsx("span", { children: "PRIORITY:" }), _jsxs("select", { value: selectedPriorityFilter, onChange: e => setSelectedPriorityFilter(e.target.value), className: "bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none", children: [_jsx("option", { value: "ALL", children: "ALL PRIORITIES" }), _jsx("option", { value: "CRITICAL", children: "CRITICAL" }), _jsx("option", { value: "HIGH", children: "HIGH" }), _jsx("option", { value: "MEDIUM", children: "MEDIUM" }), _jsx("option", { value: "LOW", children: "LOW" })] })] })] }), _jsx("div", { className: "flex items-center gap-3 text-slate-400", children: _jsxs("span", { children: [filteredTasks.length, " Tasks matching filter"] }) })] }), viewMode === 'KANBAN' && (_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-5", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-slate-400" }), _jsx("span", { className: "text-xs font-bold font-hud text-white uppercase tracking-wider", children: "TO DO" })] }), _jsx("span", { className: "text-xs font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 font-bold", children: todoTasks.length })] }), _jsxs("div", { className: "space-y-3 min-h-[400px]", children: [todoTasks.map(task => renderTaskCard(task)), todoTasks.length === 0 && (_jsx("div", { className: "p-8 rounded-xl border border-dashed border-white/10 text-center text-xs font-mono text-slate-500", children: "No tasks waiting in To Do." }))] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" }), _jsx("span", { className: "text-xs font-bold font-hud text-cyan-300 uppercase tracking-wider", children: "IN PROGRESS" })] }), _jsx("span", { className: "text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold", children: inProgressTasks.length })] }), _jsxs("div", { className: "space-y-3 min-h-[400px]", children: [inProgressTasks.map(task => renderTaskCard(task)), inProgressTasks.length === 0 && (_jsx("div", { className: "p-8 rounded-xl border border-dashed border-white/10 text-center text-xs font-mono text-slate-500", children: "No tasks actively in progress." }))] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400" }), _jsx("span", { className: "text-xs font-bold font-hud text-emerald-300 uppercase tracking-wider", children: "COMPLETED" })] }), _jsx("span", { className: "text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold", children: completedTasks.length })] }), _jsxs("div", { className: "space-y-3 min-h-[400px]", children: [completedTasks.map(task => renderTaskCard(task)), completedTasks.length === 0 && (_jsx("div", { className: "p-8 rounded-xl border border-dashed border-white/10 text-center text-xs font-mono text-slate-500", children: "No tasks completed yet." }))] })] })] })), viewMode === 'LIST' && (_jsx("div", { className: "rounded-xl border border-white/10 overflow-hidden bg-[#0a0f1d]", children: _jsxs("table", { className: "w-full text-left text-xs font-mono", children: [_jsx("thead", { className: "bg-white/5 border-b border-white/10 text-slate-400 text-[10px] uppercase", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3", children: "Status" }), _jsx("th", { className: "p-3", children: "Task Details" }), _jsx("th", { className: "p-3", children: "Case ID" }), _jsx("th", { className: "p-3", children: "Priority" }), _jsx("th", { className: "p-3", children: "Due Date" }), _jsx("th", { className: "p-3", children: "Assigned To" }), _jsx("th", { className: "p-3 text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-white/5", children: filteredTasks.map(task => (_jsxs("tr", { className: "hover:bg-white/[0.02] transition-colors", children: [_jsx("td", { className: "p-3", children: _jsxs("select", { value: task.status, onChange: e => updateTaskStatus(task.id, e.target.value), className: `text-[10px] font-mono px-2 py-1 rounded border bg-black/60 font-bold ${task.status === 'COMPLETED'
                                                ? 'text-emerald-400 border-emerald-500/30'
                                                : task.status === 'IN_PROGRESS'
                                                    ? 'text-cyan-400 border-cyan-500/30'
                                                    : 'text-slate-400 border-white/10'}`, children: [_jsx("option", { value: "TODO", children: "TO DO" }), _jsx("option", { value: "IN_PROGRESS", children: "IN PROGRESS" }), _jsx("option", { value: "COMPLETED", children: "COMPLETED" })] }) }), _jsxs("td", { className: "p-3", children: [_jsx("div", { className: "font-bold text-white text-xs", children: task.title }), _jsx("div", { className: "text-slate-400 text-[11px] truncate max-w-xs", children: task.description })] }), _jsx("td", { className: "p-3 text-cyan-400 font-bold", children: task.caseId }), _jsx("td", { className: "p-3", children: _jsx("span", { className: `px-2 py-0.5 rounded text-[10px] border ${priorityColors[task.priority]}`, children: task.priority }) }), _jsx("td", { className: "p-3", children: _jsxs("span", { className: isOverdue(task.dueDate, task.status) ? 'text-rose-400 font-bold flex items-center gap-1' : 'text-slate-300', children: [isOverdue(task.dueDate, task.status) && _jsx(AlertTriangle, { className: "w-3 h-3 text-rose-400" }), task.dueDate] }) }), _jsx("td", { className: "p-3 text-slate-300", children: task.assignedTo || 'Unassigned' }), _jsxs("td", { className: "p-3 text-right space-x-2", children: [_jsx("button", { onClick: () => handleOpenEditModal(task), className: "text-slate-400 hover:text-white p-1", children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => deleteTask(task.id), className: "text-slate-400 hover:text-rose-400 p-1", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }, task.id))) })] }) })), _jsx(Modal, { isOpen: isModalOpen, onClose: () => setIsModalOpen(false), title: editingTask ? 'EDIT INVESTIGATION TASK' : 'ASSIGN NEW INVESTIGATION TASK', children: _jsxs("form", { onSubmit: handleSaveTask, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: ["TASK TITLE ", _jsx("span", { className: "text-cyan-400", children: "*" })] }), _jsx("input", { type: "text", value: taskTitle, onChange: e => setTaskTitle(e.target.value), placeholder: "e.g. Subpoena Bank Surveillance Video", required: true, className: "w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: "TASK DESCRIPTION" }), _jsx("textarea", { rows: 3, value: taskDescription, onChange: e => setTaskDescription(e.target.value), placeholder: "Operational details, expected deliverables, forensic leads...", className: "w-full bg-black/50 border border-white/10 rounded-xl p-3 text-xs font-sans text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: "ASSOCIATED CASE" }), _jsx("select", { value: taskCaseId, onChange: e => setTaskCaseId(e.target.value), className: "w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400", children: cases.map(c => (_jsxs("option", { value: c.id, children: [c.id, " - ", c.title.substring(0, 20), "..."] }, c.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: "PRIORITY LEVEL" }), _jsxs("select", { value: taskPriority, onChange: e => setTaskPriority(e.target.value), className: "w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400", children: [_jsx("option", { value: "CRITICAL", children: "CRITICAL" }), _jsx("option", { value: "HIGH", children: "HIGH" }), _jsx("option", { value: "MEDIUM", children: "MEDIUM" }), _jsx("option", { value: "LOW", children: "LOW" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: "DUE DATE" }), _jsx("input", { type: "date", value: taskDueDate, onChange: e => setTaskDueDate(e.target.value), className: "w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-mono uppercase text-slate-300 mb-1 font-bold", children: "ASSIGNED INVESTIGATOR" }), _jsx("input", { type: "text", value: taskAssignedTo, onChange: e => setTaskAssignedTo(e.target.value), className: "w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400" })] })] }), _jsxs("div", { className: "flex items-center justify-end gap-3 pt-3 border-t border-white/5", children: [_jsx(Button, { variant: "ghost", size: "sm", type: "button", onClick: () => setIsModalOpen(false), children: "CANCEL" }), _jsx(Button, { variant: "primary", size: "sm", type: "submit", children: editingTask ? 'UPDATE TASK' : 'ASSIGN TASK' })] })] }) })] }));
    function renderTaskCard(task) {
        const overdue = isOverdue(task.dueDate, task.status);
        return (_jsxs("div", { className: "p-4 rounded-xl bg-[#0a0f1d] border border-white/10 hover:border-cyan-400/40 transition-all shadow-md group relative space-y-3", children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsx("span", { className: `px-2 py-0.5 rounded text-[10px] font-mono border font-bold ${priorityColors[task.priority]}`, children: task.priority }), _jsxs("div", { className: "flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity", children: [_jsx("button", { onClick: () => handleOpenEditModal(task), className: "text-slate-400 hover:text-white p-1", children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) }), _jsx("button", { onClick: () => deleteTask(task.id), className: "text-slate-400 hover:text-rose-400 p-1", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-sm font-bold font-hud text-white leading-snug", children: task.title }), task.description && (_jsx("p", { className: "text-xs text-slate-400 line-clamp-2 mt-1 font-sans", children: task.description }))] }), _jsxs("div", { className: "pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400", children: [_jsxs("div", { className: "flex items-center gap-1 text-cyan-400 font-bold", children: [_jsx(FolderOpen, { className: "w-3 h-3" }), _jsx("span", { children: task.caseId })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(User, { className: "w-3 h-3 text-slate-500" }), _jsx("span", { className: "truncate max-w-[100px]", children: task.assignedTo || 'Unassigned' })] })] }), _jsxs("div", { className: "flex items-center justify-between pt-1 text-[10px] font-mono", children: [_jsxs("div", { className: `flex items-center gap-1 ${overdue ? 'text-rose-400 font-bold' : 'text-slate-400'}`, children: [_jsx(Calendar, { className: "w-3 h-3" }), _jsxs("span", { children: ["Due ", task.dueDate] }), overdue && _jsx("span", { className: "text-[9px] uppercase tracking-wider text-rose-400", children: "(OVERDUE)" })] }), _jsxs("select", { value: task.status, onChange: e => updateTaskStatus(task.id, e.target.value), className: "bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-slate-300 focus:outline-none", children: [_jsx("option", { value: "TODO", children: "\u2192 To Do" }), _jsx("option", { value: "IN_PROGRESS", children: "\u2192 In Progress" }), _jsx("option", { value: "COMPLETED", children: "\u2192 Completed" })] })] })] }, task.id));
    }
};
