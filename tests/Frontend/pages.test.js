import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { after, afterEach, test } from 'node:test';
import { close, load, scrolledTo, sent, show } from './screen.js';

let page;
afterEach(async () => { await page?.leave(); page = undefined; sent.length = scrolledTo.length = 0; });
after(close);

const NOTICE = 'What you typed is still here';
const rules = { version: 'one', plans: true, trials: true, graceDays: 7, renewalDays: 7, reminderDays: 3, people: { all: 0, trialing: 0, grace: 0, over: 0 }, settingsNav: [] };
const access = { version: 'one', limits: [{ key: 'sites', label: 'Sites', value: 3, open: true }], features: [], customers: { create: true }, settingsNav: [] };
const billing = {
    version: 'one', midtrans: { hasKey: false, sandbox: true, problem: null }, plans: true, open: 0, waiting: 0, held: 0, settingsNav: [],
    values: { billing: true, daysToPay: 7, proofEmail: '', sellerName: 'Old', sellerAddress: 'Here', sellerTaxNumber: '', sellerEmail: 'a@example.com', midtrans: false, bankTransfer: true, bankName: 'Bank', bankNumber: '1', bankHolder: 'Us', bankInstructions: '', taxRate: '0', taxIncluded: false, numberFormat: '{number}', numberDigits: 4, numberYearly: false },
};
const plan = { id: 1, customers: 0, renewing: { monthly: 0, yearly: 0 }, list: true, product: { version: 'one', name: 'Studio', description: '', monthly: 100, yearly: null, trial: 0, currency: 'IDR', active: true, includes: [{ key: 'sites', label: 'Sites', feature: false, to: 'number', value: 5, everyone: 1 }] } };

/** Each form that says from which version it was filled in: one of its fields, what somebody types there, and how a colleague changes it. */
const forms = {
    PlanRules: { props: rules, field: 'graceDays', theirs: { ...rules, version: 'two', graceDays: 30 }, own: '7', other: '30' },
    Access: { props: access, field: 'How many Sites', theirs: { ...access, version: 'two', limits: [{ ...access.limits[0], value: 30 }] }, own: '3', other: '30' },
    Billing: { props: billing, field: 'daysToPay', theirs: { ...billing, version: 'two', values: { ...billing.values, daysToPay: 30 } }, own: '7', other: '30' },
    'Products/Edit': { props: plan, field: 'trial', theirs: { ...plan, product: { ...plan.product, version: 'two', trial: 30 } }, own: '0', other: '30' },
};

for (const [name, { props, field, theirs, own, other }] of Object.entries(forms)) {
    const open = async () => { page = await show((await load(`/resources/js/pages/${name}.tsx`)).default, props); };
    const refused = async () => {
        await open();
        assert.equal(page.given(field).value, own);
        await page.type(field, '12');
        await page.submit();
        assert.equal(sent.at(-1).data.version, 'one');
        await page.answer(theirs, { version: 'Changed.' });
    };

    test(`${name}: who saves second keeps what they typed, and can save it anyway`, async () => {
        await refused();
        assert.equal(page.given(field).value, '12');
        assert.ok(page.has(NOTICE));
        assert.equal(scrolledTo.length, 1);

        await page.submit(); // Only who chooses to saves over it.
        assert.equal(sent.at(-1).data.version, 'one');
        await page.answer(theirs, { version: 'Changed.' });
        await page.click('Save mine anyway');
        assert.equal(sent.length, 2); // It asks first.
        await page.click('Save mine anyway');
        assert.equal(sent.at(-1).data.version, 'two');
        // A third person was faster still.
        await page.answer(name === 'Products/Edit' ? { ...theirs, product: { ...theirs.product, version: 'three' } } : { ...theirs, version: 'three' }, { version: 'Changed.' });
        assert.equal(page.given(field).value, '12');
        assert.ok(page.has(NOTICE));
    });

    test(`${name}: they can load what the colleague saved`, async () => {
        await refused();
        await page.click('Load theirs');
        assert.equal(page.given(field).value, other);
        assert.ok(!page.has(NOTICE));
    });

    test(`${name}: starts afresh after a save of its own`, async () => {
        await open();
        await page.type(field, '30');
        await page.submit();
        assert.equal(page.given('Save').disabled, true);
        await page.answer(theirs);
        assert.equal(page.given(field).value, other);
        assert.ok(!page.has(NOTICE));
        assert.equal(page.given('Save').disabled, false);
    });
}

test('the first field that is wrong gets the focus, and says so', async () => {
    page = await show((await load('/resources/js/pages/PlanRules.tsx')).default, rules);
    await page.type('graceDays', '1.5');
    await page.submit();
    assert.equal(sent.at(-1).data.graceDays, '1.5'); // As it was typed: the server says what is wrong with it.
    await page.answer(rules, { graceDays: 'A whole number.', reason: 'Say why.' });
    assert.equal(page.focused(), 'graceDays');
    assert.deepEqual([page.given('graceDays')['aria-invalid'], page.given('graceDays')['aria-describedby']], ['true', 'graceDays-help graceDays-error']);
    assert.equal(page.find('graceDays-error').textContent, 'A whole number.');
    assert.equal(page.given('reason')['aria-describedby'], 'reason-help reason-error');
});

test('a price that needs a yes: what is wrong is on the page, not in the question', async () => {
    page = await show((await load('/resources/js/pages/Products/Edit.tsx')).default, { ...plan, renewing: { monthly: 2, yearly: 0 } });
    await page.type('monthly', '200');
    await page.submit();
    assert.equal(sent.length, 0);
    await page.click('Save');
    await page.answer(plan, { name: 'Needed.' });
    assert.ok(!page.has('Save the new price?'));
    assert.equal(page.find('name-error').textContent, 'Needed.');
    assert.equal(page.given('monthly').value, '200');
});

test('a dialog says what is wrong under the field it is about, and its button is never grey without a reason', async () => {
    const invoice = { id: 1, number: 'INV-1', state: 'open', status: 'open', issued: '2027-01-01', due: '2027-01-08', total: 100, currency: 'IDR', plan: 'Studio', interval: 'month', lines: [], credit: 0, tax: 0, credited: 0, paid: null, voided: null, end: null, renews: false };
    const props = { invoice, customer: { id: 1, name: 'Olga', email: 'o@example.com' }, payments: [], proof: false, may: { paid: true, void: true } };
    page = await show((await load('/resources/js/pages/Invoices/Show.tsx')).default, props);
    await page.click('Mark as paid');
    assert.ok(!page.given('Mark as paid').disabled);
    await page.click('Mark as paid');
    assert.equal(sent.at(-1).data.amount, null);
    await page.answer(props, { amount: 'It must match.', reason: 'Say why.' });
    assert.equal(page.find('amount-error').textContent, 'It must match.');
    assert.equal(page.find('reason-error').textContent, 'Say why.');
    assert.equal(page.given('amount')['aria-describedby'], 'amount-error');
});

test('an invoice is only made while its total is on the screen, and what is missing is still said', async (t) => {
    const product = (id, name) => ({ id, name, active: true, intervals: ['month', 'year'], prices: [100, 1000], currency: 'IDR', includes: [] });
    const props = { invoices: [], customer: { id: 1, name: 'Olga', email: 'o@example.com' }, plan: null, version: 'one', products: [product(1, 'Starter'), product(2, 'Studio')], mayMake: true };
    const total = (name) => ({ ok: true, status: 200, json: async () => ({ lines: [{ name, interval: 'month', amount: 100 }], subtotal: 100, tax: 0, total: 100, currency: 'IDR', percent: null }) });
    let reply = total('Line of Starter');
    t.mock.method(globalThis, 'fetch', async () => { if (reply instanceof Error) throw reply; return reply; });
    const make = () => page.given('Create invoice');
    page = await show((await load('/resources/js/pages/Customers/Invoices.tsx')).Invoices, props);
    await page.click('New invoice');
    assert.ok(make().disabled);
    assert.ok(page.has('Working out the total…'));
    await page.wait();
    assert.ok(page.has('Line of Starter'));
    assert.ok(!make().disabled);

    // The total of before is not that of the plan or the period they choose now.
    for (const [field, value] of [['product', '2'], ['interval', 'year']]) {
        reply = total(`Line of ${value}`);
        await page.choose(field, value);
        assert.ok(make().disabled);
        assert.ok(!page.has('Line of'));
        await page.wait();
        assert.ok(page.has(`Line of ${value}`));
        assert.ok(!make().disabled);
    }

    await page.submit();
    await page.answer(props, { reason: 'Say why.' });
    assert.equal(page.find('reason-error').textContent, 'Say why.');

    // The price changed while they looked: they see the new one before they make it.
    const price = async (amount) => ({ ...await total(`Line for ${amount}`).json(), total: amount });
    await page.type('reason', 'By phone');
    await page.wait();
    reply = { ok: true, status: 200, json: () => price(250) };
    await page.submit();
    assert.deepEqual([sent.at(-1).data.total, sent.at(-1).data.currency], [100, 'IDR']);
    await page.answer(props, { total: 'The price has changed.' });
    assert.ok(page.has('The price has changed.'));
    assert.ok(make().disabled);
    await page.wait();
    assert.ok(page.has('Line for 250'));
    assert.equal(page.given('reason').value, 'By phone');
    assert.ok(!make().disabled);
    await page.submit();
    assert.equal(sent.at(-1).data.total, 250);
    await page.answer(props, { reason: 'Say why.' });

    reply = new Error('offline');
    await page.choose('product', '1');
    await page.wait();
    assert.ok(make().disabled);
    assert.ok(page.has('The total could not be loaded'));
    reply = total('Line of again');
    await page.click('Try again');
    await page.wait();
    assert.ok(page.has('Line of again'));
    assert.ok(!make().disabled);

    reply = { ok: false, status: 422, json: async () => ({ message: 'No.', errors: { product: ['They paid already.'] } }) };
    await page.choose('product', '2');
    await page.wait();
    assert.equal(page.find('product-error').textContent, 'They paid already.');
    assert.ok(make().disabled);
    assert.ok(!page.has('The total could not be loaded'));
});

test('a plan is moved from its menu without losing the place, and it is said where it is', async () => {
    const row = (id, name, used = true) => ({ id, name, description: null, currency: 'IDR', monthly: 1, yearly: null, trial: 0, active: true, used, customers: 1200, includes: [] });
    const [a, b, c] = [row(1, 'A'), row(2, 'B', false), row(3, 'C')];
    const props = { order: [1, 2, 3], products: { rows: [a, b, c], total: 3, from: 1, to: 3, page: 1, pages: 1 }, may: { create: false, update: true, delete: true } };
    page = await show((await load('/resources/js/pages/Products/Index.tsx')).default, props);
    assert.equal(page.menu('B')[0].attributes.href, '/admin/saas/products/2/edit');
    assert.deepEqual(page.menu('B').map((one) => one.textContent), ['Edit', 'Move up', 'Move down', '', 'Delete']);
    assert.deepEqual(page.menu('C').map((one) => one.textContent), ['Edit', 'Move up', 'Move down']); // Somebody has it.
    await page.pick('C', 'Move up');
    assert.deepEqual(sent.at(-1).data.ids, [1, 3, 2]);
    await page.pick('C', 'Move up'); // Too soon: the order of before is not there yet.
    assert.equal(sent.length, 1);
    await page.answer({ ...props, order: [1, 3, 2], products: { ...props.products, rows: [a, c, b] } });
    assert.equal(page.focused(), 'Actions for C');
    assert.ok(page.has('C is now number 2 of 3.'));

    await page.pick('C', 'Move up');
    await page.answer({ ...props, order: [3, 1, 2], products: { ...props.products, rows: [c, a, b] } }, { ids: 'Move it again.' });
    assert.ok(!page.has('C is now number 1 of 3.'));
    const off = (name, label) => page.isOff(page.menu(name).find((one) => one.textContent === label));
    assert.deepEqual([off('C', 'Move up'), off('C', 'Move down'), off('B', 'Move down'), off('B', 'Move up')], [true, false, true, false]);
    await page.render({ ...props, products: { rows: [c], from: 3, to: 3, page: 2, pages: 2, total: 3 } });
    await page.pick('C', 'Move up');
    assert.deepEqual(sent.at(-1).data.ids, [1, 3, 2]);
});

const LISTS = {
    Customers: { query: { search: 'zzz', show: 'own' }, holds: false, entities: [], customers: null },
    Workspaces: { query: { search: 'zzz', state: 'off' }, entities: [], workspaces: null },
    Invoices: { query: { search: 'zzz', status: 'paid' }, invoices: null, may: { customers: true } },
    Payments: { counts: { all: 7, review: 3, paid: 4, pending: 0, failed: 0, refunded: 0, back: 0 }, query: { search: 'zzz', status: 'paid' }, payments: null },
};
for (const [name, props] of Object.entries(LISTS)) {
    test(`${name}: when nothing matches, the search and the filter are cleared in one go`, async () => {
        const none = { rows: [], total: 0, page: 1, pages: 1, previous: null, next: null };
        page = await show((await load(`/resources/js/pages/${name}/Index.tsx`)).default, Object.fromEntries(Object.entries(props).map(([key, value]) => [key, value ?? none])));
        assert.equal(document.body.all.find((node) => node.nodeName === 'x-table')?.attributes.role, 'table');
        if (name === 'Payments') assert.ok(page.has('To review3'));
        await page.click('Clear filters');
        assert.deepEqual([sent.at(-1).url, sent.at(-1).data], [`/admin/saas/${name.toLowerCase()}`, {}]);
    });
}

test('rupiah is written one way in every language, and no amount is another one', async () => {
    const { money } = await load('/resources/js/state.tsx');
    for (const lang of ['', 'en', 'id', 'nl']) {
        document.documentElement.lang = lang;
        assert.equal(money(1001100, 'IDR').replaceAll('\u00a0', ' '), 'Rp 1.001.100');
    }
    document.documentElement.lang = 'en';
    assert.equal(money(1001100, 'USD'), '$1,001,100');
    document.documentElement.lang = '';
});

test('a date is written by the panel', async () => {
    assert.equal((await load('/resources/js/form.tsx')).day('2027-03-31'), "the panel's 2027-03-31");
});

const customer = { id: 1, name: 'Olga', email: 'o@example.com' };
const own = { plan: null, open: null, version: 'one', products: [], grace: { days: 7, everyone: 7, own: null }, limits: [{ key: 'sites', label: 'Sites', limit: 3, free: 3, total: 1, inUse: 1, own: null, plan: null }], features: [], invoices: null, suggested: '2027-03-31', workspaces: null, self: false, plansOff: false, may: { override: true } };

test('in a dialog the first field that is wrong gets the focus, and the date says its error', async () => {
    const props = { customer, ...own };
    page = await show((await load('/resources/js/pages/Customers/Show.tsx')).default, props);
    await page.click('Change: Sites');
    assert.equal(page.find('until').attributes['aria-describedby'], 'until-help');
    await page.submit();
    await page.answer(props, { until: 'Choose a later day.', reason: 'Say why.' });
    assert.equal(page.focused(), 'until');
    assert.equal(page.find('until').attributes['aria-describedby'], 'until-help until-error');
    assert.equal(page.find('until-error').textContent, 'Choose a later day.');
});

test('a question that is refused gives the focus to what is wrong in it', async () => {
    const props = { invoice: { id: 1, number: 'INV-1', state: 'review', status: 'open', issued: '2027-01-01', due: '2027-01-08', total: 100, currency: 'IDR', plan: 'Studio', interval: 'month', lines: [], credit: 0, tax: 0, credited: 0, paid: null, voided: null, end: null, renews: false }, customer, payments: [], proof: false, may: { void: true } };
    page = await show((await load('/resources/js/pages/Invoices/Show.tsx')).default, props);
    assert.ok(page.has('To review')); // It waits for staff.
    assert.ok(page.has('Back to invoices'));
    await page.click('Void invoice');
    assert.ok(page.has('Are you sure?Make INV-1 void? It keeps'));
    assert.equal(page.given('Void invoice').variant, 'default');
    await page.click('Void invoice');
    await page.answer(props, { reason: 'Say why.' });
    assert.equal(page.focused(), 'reason');
});

test('what an invoice waits for is work for staff, and only news for the customer', async () => {
    const { InvoiceState } = await load('/resources/js/invoices.tsx');
    const badge = () => document.body.querySelector('x-badge');
    page = await show(InvoiceState, { state: 'review' });
    assert.deepEqual([badge().textContent, badge().attributes.variant], ['In review', 'secondary']);
    await page.render({ state: 'review', staff: true });
    assert.deepEqual([badge().textContent, badge().attributes.variant], ['To review', 'warning']);
});

test('the bar of a limit says how full it is, in words and in colour', async () => {
    const Usage = (await load('/resources/js/pages/Usage.tsx')).default;
    const of = (total, limit) => ({ usage: [{ key: 'sites', label: 'Sites', limit, total, inUse: total, waiting: { rows: [], total: 0 } }], amounts: [], plans: null });
    page = await show(Usage, of(3, 5));
    const bar = () => { const meter = document.body.querySelector('[role="meter"]'); return meter && [meter.attributes['aria-valuenow'], meter.attributes['aria-valuemax'], meter.attributes['aria-valuetext'], /bg-(\S+)/.exec(meter.childNodes[0].className ?? meter.childNodes[0].attributes.class)[1]]; };
    assert.deepEqual(bar(), ['3', '5', '3 of 5', 'primary']);
    await page.render(of(4, 5));
    assert.deepEqual(bar(), ['4', '5', '4 of 5', 'amber-500']);
    await page.render(of(5, 5));
    assert.deepEqual(bar(), ['5', '5', '5 of 5', 'destructive']);
    await page.render(of(7, 5));
    assert.deepEqual(bar(), ['5', '5', '7 of 5', 'destructive']);
    await page.render(of(7, null));
    assert.equal(bar(), null);
});

test('what Midtrans says is in words, also what there are none for yet', async () => {
    const Show = (await load('/resources/js/pages/Payments/Show.tsx')).default;
    const props = (status, type) => ({
        payment: { id: 1, invoice: 'INV-1', method: 'midtrans', status: 'paid', amount: 100, currency: 'IDR', refunded: 0, left: 0, plan: 'Studio', interval: 'month', customer: 'Olga', account: null, message: '', proof: null, midtrans: { order: 'o-1', came: true, back: 0, status, type } },
        invoice: { id: 1, number: 'INV-1', state: 'paid', status: 'paid', end: null }, shorter: 0, customer, has: null, labels: {}, amounts: [], may: {},
    });
    page = await show(Show, props('settlement', 'cstore'));
    assert.ok(page.has('Money received') && page.has('Convenience store') && !page.has('settlement'));
    await page.render(props('on_hold', 'pay_later'));
    assert.ok(page.has('on hold') && page.has('pay later'));
});

test('no form leaves its errors to the browser', () => {
    const files = readdirSync('resources/js', { recursive: true }).filter((file) => file.endsWith('.tsx'));
    const forms = files.flatMap((file) => (readFileSync(`resources/js/${file}`, 'utf8').match(/<form[^\n]*/g) ?? []).map((form) => `${file}: ${form}`));
    assert.ok(forms.length > 10);
    assert.deepEqual(forms.filter((form) => !form.includes('noValidate')), []);
});
