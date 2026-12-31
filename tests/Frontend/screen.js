/** Shows a page of resources/js without a browser: React, and just enough of a document for it to write in. */
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

class Node {
    constructor(name, type = 1) { Object.assign(this, { nodeName: name, tagName: name, localName: name, nodeType: type, childNodes: [], attributes: {}, style: {}, namespaceURI: 'http://www.w3.org/1999/xhtml', parentNode: null }); }
    get ownerDocument() { return document; }
    get firstChild() { return this.childNodes[0] ?? null; }
    get lastChild() { return this.childNodes.at(-1) ?? null; }
    get nextSibling() { return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null; }
    get textContent() { return this.nodeType === 3 ? this.nodeValue : this.childNodes.map((node) => node.textContent).join(''); }
    set textContent(text) { this.childNodes = text === '' ? [] : [document.createTextNode(text)]; }
    appendChild(node) { return this.insertBefore(node, null); }
    insertBefore(node, before) {
        node.parentNode?.removeChild(node);
        node.parentNode = this;
        this.childNodes.splice(before === null ? this.childNodes.length : this.childNodes.indexOf(before), 0, node);
        this.watchers?.forEach((tell) => tell());
        return node;
    }
    removeChild(node) { this.childNodes.splice(this.childNodes.indexOf(node), 1); node.parentNode = null; return node; }
    contains(node) { return node !== null && (node === this || this.contains(node?.parentNode ?? null)); }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    removeAttribute(name) { delete this.attributes[name]; }
    getAttribute(name) { return this.attributes[name] ?? null; }
    hasAttribute(name) { return name in this.attributes; }
    addEventListener() {}
    removeEventListener() {}
    scrollIntoView() { scrolledTo.push(this); }
    focus() { document.activeElement = this; }
    /** The few that are asked for: by its name, by an attribute, or both of them. */
    querySelector(wanted) {
        const [last, ...outer] = wanted.split(' ').reverse();
        const [, name, key, value] = /^([\w-]*)(?:\[([\w-]+)="(\w+)"\])?$/.exec(last);
        const fits = (node) => node.nodeType === 1 && (name === '' || node.nodeName === name) && (key === undefined || node.attributes[key] === value);
        const inside = (node) => outer.length === 0 || (node !== null && (node.nodeName === outer[0] || inside(node.parentNode)));
        return this.all.find((node) => fits(node) && inside(node.parentNode)) ?? null;
    }
    get all() { return this.childNodes.flatMap((node) => [node, ...node.all]); }
}

export const scrolledTo = [];
const document = Object.assign(new Node('#document', 9), {
    createElement: (name) => new Node(name), createElementNS: (_, name) => new Node(name), createTextNode: (text) => Object.assign(new Node('#text', 3), { nodeValue: text }),
    documentElement: new Node('html'), body: new Node('body'), activeElement: null, cookie: '', defaultView: globalThis,
    querySelector: (wanted) => document.body.querySelector(wanted),
});
class MutationObserver {
    constructor(tell) { this.tell = tell; }
    observe(node) { this.node = node; (node.watchers ??= new Set()).add(this.tell); }
    disconnect() { this.node.watchers.delete(this.tell); }
}
Object.assign(globalThis, {
    MutationObserver,
    document, window: globalThis, Node, HTMLElement: Node, HTMLIFrameElement: class {}, IS_REACT_ACT_ENVIRONMENT: true, addEventListener() {}, removeEventListener() {},
    getSelection: () => null, fetch: async () => ({ ok: true, json: async () => ({}) }),
});

const panel = fileURLToPath(new URL('panel.js', import.meta.url));
const vite = await createServer({
    configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true },
    resolve: { alias: [{ find: /^(@imajiner\/admin-sdk(\/ui)?|@inertiajs\/react)$/, replacement: panel }] },
});
export const close = () => vite.close();
export const load = (path) => vite.ssrLoadModule(path);
export const { sent } = await load(panel);

const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');

/** Mounts a component. What it finds is by `id`, by its label or by the text of a button: in the dialog, when one is open. */
export async function show(Component, props) {
    const root = createRoot(document.body);
    const render = (now) => act(async () => root.render(createElement(Component, now)));
    await render(props);
    const all = () => document.body.all;
    // What React was given for it: also the handlers, which a document would call.
    const given = (node) => node[Object.keys(node).find((key) => key.startsWith('__reactProps$'))];
    const find = (wanted) => {
        const dialog = all().find((one) => one.nodeName === 'x-dialog');
        const node = (dialog ?? document.body).all.find((one) => one.nodeType === 1 && (one.attributes.id === wanted || one.attributes['aria-label'] === wanted || (one.nodeName === 'x-button' && one.textContent === wanted)));
        if (!node) throw new Error(`"${wanted}" is not on the page.`);
        return node;
    };

    const page = {
        render, find, given: (wanted) => given(find(wanted)),
        // Its name, not the node: a test that fails would print all of React with it.
        focused: () => document.activeElement?.attributes.id ?? document.activeElement?.attributes['aria-label'],
        has: (text) => document.body.textContent.includes(text),
        type: (id, value) => act(async () => given(find(id)).onChange({ target: { value } })),
        click: (label) => act(async () => { find(label).focus(); given(find(label)).onClick?.(); }),
        /** What the menu of a row, or of the page, has. */
        menu: (of) => {
            let node = find(`Actions for ${of}`);
            while (node.nodeName !== 'x-menu') node = node.parentNode;
            return node.all.filter((one) => ['x-menu-item', 'x-link', 'a', 'x-menu-separator'].includes(one.nodeName));
        },
        pick: (of, label) => act(async () => {
            find(`Actions for ${of}`).focus(); // The menu gives it back when it closes.
            given(page.menu(of).find((one) => one.textContent === label)).onSelect();
        }),
        isOff: (node) => given(node).disabled === true,
        choose: (id, value) => act(async () => given(find(id).parentNode).onValueChange(value)),
        /** Until what a form asks while it is filled in is answered. */
        wait: () => act(() => new Promise((done) => setTimeout(done, 300))),
        submit: () => act(async () => given(all().find((node) => node.nodeName === 'form')).onSubmit({ preventDefault() {} })),
        /** The server answers the last request: with other props, and with what is wrong. As Inertia does: first the page, then the rest. */
        answer: async (now, errors) => {
            const { options } = sent.at(-1);
            await render(now);
            await act(async () => { errors ? options.onError?.(errors) : options.onSuccess?.(); options.onFinish?.(); });
        },
        leave: () => act(async () => root.unmount()),
    };

    return page;
}
