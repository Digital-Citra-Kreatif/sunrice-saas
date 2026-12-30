/** What the panel gives a page, as far as these tests need it. Vite puts it in the place of the SDK and of Inertia. */
import { createElement, useState } from 'react';

/** React writes `aria-invalid={true}` as "true" on an input, and as nothing on an element of our own. */
const said = (props) => Object.fromEntries(Object.entries(props).map(([key, value]) => [key, key.startsWith('aria-') && typeof value === 'boolean' ? String(value) : value]));
const plain = (name) => (props) => createElement(name, said(props));
export const [Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, DatePicker, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SettingsLayout, Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Textarea] = [
    'x-badge', 'x-button', 'x-card', 'x-card-content', 'x-card-description', 'x-card-footer', 'x-card-header', 'x-card-title', 'x-checkbox', 'x-date-picker', 'x-input', 'x-label', 'x-select', 'x-select-content', 'x-select-item', 'x-select-trigger', 'x-select-value', 'x-settings-layout', 'x-switch', 'x-table', 'x-table-body', 'x-table-cell', 'x-table-head', 'x-table-header', 'x-table-row', 'x-textarea',
].map(plain);
export const [Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Link, Head] = ['x-dialog', 'x-dialog-content', 'x-dialog-description', 'x-dialog-footer', 'x-dialog-header', 'x-dialog-title', 'x-link', 'x-head'].map(plain);
export const PageHeader = ({ primary, actions }) => createElement('x-page-header', null, primary, actions);
export const useBreadcrumbs = () => {};
export const useUnsavedChanges = () => {};
export const adminUrl = (path) => `/admin/${path}`;
export const t = (text, values = {}) => Object.entries(values).reduce((said, [key, value]) => said.replaceAll(`:${key}`, value), text);

/** Every request, the last one last: { url, data, options }. The test answers it with `options.onError` and the like. */
export const sent = [];
const send = (url, data, options = {}) => { sent.push({ url, data, options }); options.onStart?.(); };
export const router = { post: send, put: send, delete: (url, options) => send(url, {}, options) };

/** As Inertia has it: what is typed stays until the component goes. */
export function useForm(first) {
    const [data, setData] = useState(first);
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [form] = useState({ change: (now) => now });
    const submit = (url, options = {}) => {
        setProcessing(true);
        send(url, form.change(data), {
            ...options,
            onSuccess: () => { setErrors({}); options.onSuccess?.(); },
            onError: (wrong) => { setErrors(wrong); options.onError?.(wrong); },
            onFinish: () => { setProcessing(false); options.onFinish?.(); },
        });
    };

    return {
        data, errors, processing, isDirty: data !== first, post: submit, put: submit, transform: (change) => { form.change = change; },
        clearErrors: () => setErrors({}),
        setData: (key, value) => setData((now) => (typeof key === 'function' ? key(now) : { ...now, [key]: value })),
    };
}
