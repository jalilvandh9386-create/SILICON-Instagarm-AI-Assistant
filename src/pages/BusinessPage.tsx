import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useApp } from '../context/AppContext';
import { computeBusinessCompletionPercent } from '../services/dashboardService';
import { ApiError } from '../services/apiClient';
import { BotProjectSelector } from '../components/BotProjectSelector';
import type { BusinessProfile } from '../types';

function toPersianDigits(num: number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

const BUSINESS_CATEGORIES = [
  { value: 'مد، پوشاک و اکسسوری', label: 'مد، پوشاک و اکسسوری' },
  { value: 'زیبایی، آرایشی و مراقبت پوست', label: 'زیبایی، آرایشی و مراقبت پوست' },
  { value: 'کلینیک و خدمات سلامت', label: 'کلینیک و خدمات سلامت' },
  { value: 'آموزش، مشاوره و کوچینگ', label: 'آموزش، مشاوره و کوچینگ' },
  { value: 'دکوراسیون، هنر و صنایع دستی', label: 'دکوراسیون، هنر و صنایع دستی' },
  { value: 'کافه، رستوران و شیرینی', label: 'کافه، رستوران و شیرینی' },
  { value: 'فناوری، دیجیتال و گجت', label: 'فناوری، دیجیتال و گجت' },
  { value: 'سایر خدمات و فروشگاه‌ها', label: 'سایر خدمات و فروشگاه‌ها' },
];

type CsvProduct = { name: string; price: string; summary: string };

function detectCsvDelimiter(text: string): ',' | ';' {
  let commas = 0;
  let semicolons = 0;
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted && (char === '\n' || char === '\r')) {
      break;
    } else if (!quoted && char === ',') {
      commas++;
    } else if (!quoted && char === ';') {
      semicolons++;
    }
  }
  return semicolons > commas ? ';' : ',';
}

function parseCsvRows(text: string, delimiter: ',' | ';'): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let quoteClosed = false;
  let line = 1;

  const finishRow = () => {
    row.push(field);
    if (row.some((cell) => cell.trim())) rows.push(row);
    row = [];
    field = '';
    quoteClosed = false;
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const newline = char === '\n' || char === '\r';
    const skipLf = char === '\r' && text[i + 1] === '\n';

    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          quoteClosed = true;
        }
      } else if (newline) {
        field += '\n';
        line++;
        if (skipLf) i++;
      } else {
        field += char;
      }
      continue;
    }

    if (quoteClosed) {
      if (char === ' ' || char === '\t') continue;
      if (char === delimiter) {
        row.push(field);
        field = '';
        quoteClosed = false;
        continue;
      }
      if (newline) {
        finishRow();
        line++;
        if (skipLf) i++;
        continue;
      }
      throw new Error(`ساختار نقل‌قول CSV در خط ${line} معتبر نیست.`);
    }

    if (char === '"') {
      if (field.trim()) throw new Error(`علامت نقل‌قول در خط ${line} در جای نادرست است.`);
      field = '';
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (newline) {
      finishRow();
      line++;
      if (skipLf) i++;
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error('یک علامت نقل‌قول در فایل CSV بسته نشده است.');
  if (row.length || field || quoteClosed) finishRow();
  return rows;
}

function parseProductsCsv(source: string): CsvProduct[] {
  const text = source.replace(/^\uFEFF/, '');
  if (!text.trim()) throw new Error('فایل CSV خالی است.');
  const rows = parseCsvRows(text, detectCsvDelimiter(text));
  if (rows.length < 2) throw new Error('فایل باید یک ردیف عنوان و دست‌کم یک محصول داشته باشد.');

  const normalizeHeader = (header: string) => header.trim().toLocaleLowerCase().replace(/[_\s]+/g, ' ');
  const headers = rows[0].map(normalizeHeader);
  const nameIndex = headers.findIndex((header) => ['name', 'product', 'product name', 'نام', 'نام محصول', 'عنوان محصول'].includes(header));
  const priceIndex = headers.findIndex((header) => ['price', 'قیمت', 'قیمت محصول'].includes(header));
  const summaryIndex = headers.findIndex((header) => ['summary', 'description', 'details', 'توضیحات', 'مشخصات', 'توضیحات محصول'].includes(header));
  if (nameIndex < 0) throw new Error('ستون نام محصول پیدا نشد؛ از عنوان name یا نام محصول استفاده کنید.');

  const dataRows = rows.slice(1);
  if (dataRows.length > 100) throw new Error('در هر بار حداکثر ۱۰۰ محصول را می‌توانید وارد کنید.');
  return dataRows.map((cells, index) => {
    const rowNumber = index + 2;
    const name = (cells[nameIndex] ?? '').trim();
    const price = priceIndex < 0 ? '' : (cells[priceIndex] ?? '').trim();
    const summary = summaryIndex < 0 ? '' : (cells[summaryIndex] ?? '').trim();
    if (!name) throw new Error(`نام محصول در ردیف ${rowNumber} خالی است.`);
    if (name.length > 200) throw new Error(`نام محصول در ردیف ${rowNumber} بیش از ۲۰۰ نویسه است.`);
    if (price.length > 100) throw new Error(`قیمت محصول در ردیف ${rowNumber} بیش از ۱۰۰ نویسه است.`);
    if (summary.length > 1000) throw new Error(`توضیحات محصول در ردیف ${rowNumber} بیش از ۱۰۰۰ نویسه است.`);
    return { name, price, summary };
  });
}

export const BusinessPage: React.FC = () => {
  const { business, saveBusiness, isBotApiConnected, setBotApiToken, refreshBotConfigPages } = useApp();

  const [draft, setDraft] = useState<BusinessProfile>(business);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductSummary, setNewProductSummary] = useState('');
  const [isImportingCsv, setIsImportingCsv] = useState(false);
  const [csvImportMessage, setCsvImportMessage] = useState('');
  const [csvImportError, setCsvImportError] = useState('');
  const [apiTokenInput, setApiTokenInput] = useState('');
  const [apiConnectionError, setApiConnectionError] = useState('');
  const [isConnectingApi, setIsConnectingApi] = useState(false);
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    setDraft(business);
  }, [business]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(business),
    [draft, business]
  );

  const completionPercent = useMemo(
    () => computeBusinessCompletionPercent(draft),
    [draft]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveBusiness(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConnectBotApi = async () => {
    const token = apiTokenInput.trim();
    if (!token) return;
    setApiConnectionError('');
    setIsConnectingApi(true);
    setBotApiToken(token);
    try {
      await refreshBotConfigPages();
      setApiTokenInput('');
    } catch (error) {
      setBotApiToken('');
      setApiConnectionError(
        error instanceof ApiError && error.status === 403
          ? 'توکن نامعتبر است یا ADMIN_TOKEN روی سرور بات تنظیم نشده است.'
          : error instanceof ApiError && error.status === 409
          ? 'پروژه انتخاب‌شده به صفحه متصل نیست؛ فهرست صفحات اینستاگرام را بررسی کنید.'
          : 'اتصال به بات ناموفق بود؛ سرور و مسیر API را بررسی کنید.'
      );
    } finally {
      setIsConnectingApi(false);
    }
  };

  const handleAddProduct = () => {
    if (!newProductName.trim()) return;
    setDraft((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        {
          id: `prod-${Date.now()}`,
          name: newProductName.trim(),
          price: newProductPrice.trim(),
          summary: newProductSummary.trim() || 'موجود برای ثبت سفارش',
        },
      ],
    }));
    setNewProductName('');
    setNewProductPrice('');
    setNewProductSummary('');
  };

  const handleCsvImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setIsImportingCsv(true);
    setCsvImportMessage('');
    setCsvImportError('');
    try {
      if (file.size > 1_000_000) throw new Error('حجم فایل CSV نباید بیشتر از ۱ مگابایت باشد.');
      const imported = parseProductsCsv(await file.text());
      const current = draftRef.current;
      const seenNames = new Set(current.products.map((product) => product.name.trim().toLocaleLowerCase()));
      const additions: CsvProduct[] = [];
      let duplicateCount = 0;
      imported.forEach((product) => {
        const key = product.name.toLocaleLowerCase();
        if (seenNames.has(key)) {
          duplicateCount++;
          return;
        }
        seenNames.add(key);
        additions.push(product);
      });

      if (current.products.length + additions.length > 100) {
        throw new Error('مجموع محصولات فهرست نمی‌تواند بیشتر از ۱۰۰ مورد باشد.');
      }
      if (additions.length) {
        const timestamp = Date.now();
        const nextDraft = {
          ...current,
          products: [
            ...current.products,
            ...additions.map((product, index) => ({
              id: `prod-csv-${timestamp}-${index}`,
              name: product.name,
              price: product.price,
              summary: product.summary || 'موجود برای ثبت سفارش',
            })),
          ],
        };
        draftRef.current = nextDraft;
        setDraft(nextDraft);
      }

      setCsvImportMessage(
        additions.length
          ? `${toPersianDigits(additions.length)} محصول اضافه شد؛ ${toPersianDigits(duplicateCount)} مورد تکراری نادیده گرفته شد.`
          : `محصول جدیدی اضافه نشد؛ ${toPersianDigits(duplicateCount)} مورد تکراری بود.`
      );
    } catch (error) {
      setCsvImportError(error instanceof Error ? error.message : 'خواندن فایل CSV ناموفق بود.');
    } finally {
      setIsImportingCsv(false);
    }
  };

  const handleRemoveProduct = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  };

  const handleAddFaq = () => {
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    setDraft((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}`,
          question: newFaqQuestion.trim(),
          answer: newFaqAnswer.trim(),
        },
      ],
    }));
    setNewFaqQuestion('');
    setNewFaqAnswer('');
  };

  const handleRemoveFaq = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-page-enter">
      {/* Header with Live Completion Metric & Save/Cancel */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-white/45">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#181E34]">اطلاعات و دانش کسب‌وکار</h1>
            <span className="text-xs font-bold text-[#3B6B70] tabular-nums">
              تکمیل: {toPersianDigits(completionPercent)}٪
            </span>
          </div>
          <p className="text-sm text-[#4A516B]">
            تمامی پاسخ‌های دستیار درباره محصولات، قیمت‌ها، ارسال و قوانین بر پایه این دانش شکل می‌گیرند
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isDirty && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={() => setDraft(business)}
            >
              لغو تغییرات
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={<Save size={14} />}
            isLoading={isSaving}
            disabled={!isDirty}
          >
            ذخیره دانش کسب‌وکار
          </Button>
        </div>
      </div>

      <BotProjectSelector />

      {/* Section 1: Business Identity & Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
          <h2 className="text-base font-bold text-[#181E34]">معرفی برند و مخاطبان</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="نام کسب‌وکار یا برند"
              value={draft.businessName}
              onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
              placeholder="نام فروشگاه یا مجموعه"
            />
            <Select
              label="دسته‌بندی فعالیت"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              options={BUSINESS_CATEGORIES}
            />
          </div>

          <Textarea
            label="توضیح معرفی کسب‌وکار"
            rows={3}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="توضیح کوتاهی درباره مزیت‌ها، سبک فعالیت و ارزش پیشنهادی برند بنویسید..."
          />

          <Textarea
            label="مخاطبان و مشتریان هدف"
            rows={2}
            value={draft.targetAudience}
            onChange={(e) => setDraft({ ...draft, targetAudience: e.target.value })}
            placeholder="مشتریان اصلی شما چه کسانی هستند؟"
          />
        </div>

        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#181E34]">اطلاعات تماس و ساعات پاسخ‌گویی</h2>
          <Input
            label="شماره تماس / واتساپ پشتیبانی"
            dir="ltr"
            value={draft.contactPhone}
            onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
            className="text-left font-mono"
            placeholder="021-88001122"
          />
          <Input
            label="وب‌سایت یا نشانی حضوری"
            value={draft.websiteOrAddress}
            onChange={(e) => setDraft({ ...draft, websiteOrAddress: e.target.value })}
            placeholder="تهران، ... یا آدرس سایت"
          />
          <Input
            label="ساعات کاری و ارسال"
            value={draft.workingHours}
            onChange={(e) => setDraft({ ...draft, workingHours: e.target.value })}
            placeholder="مثلاً شنبه تا پنج‌شنبه ۱۰ تا ۲۰"
          />
        </div>
      </div>

      {/* Section 2: Products & Services */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#181E34]">محصولات و خدمات کلیدی</h2>
            <p className="text-xs text-[#4A516B]">
              ستون‌های name,price,summary یا نام محصول,قیمت,توضیحات؛ مقادیر دارای کاما را داخل " " بگذارید. موارد تکراری نادیده گرفته می‌شوند.
            </p>
            <p dir="ltr" className="mt-1 text-[11px] text-[#4A516B]">
              <code>name,price,summary</code>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="text-xs font-semibold text-[#3B6B70] tabular-nums">
              {toPersianDigits(draft.products.length)} مورد
            </span>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvImport}
              className="sr-only"
              tabIndex={-1}
              aria-label="انتخاب فایل CSV محصولات"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Upload size={14} />}
              isLoading={isImportingCsv}
              disabled={isImportingCsv || isSaving}
              onClick={() => csvInputRef.current?.click()}
            >
              ورود CSV
            </Button>
          </div>
        </div>

        {csvImportMessage && <p role="status" className="text-xs text-[#176B50]">{csvImportMessage}</p>}
        {csvImportError && <p role="alert" className="text-xs text-[#8F2E3B]">{csvImportError}</p>}

        <div className="rounded-2xl border border-white/70 bg-white/45 p-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-[#181E34]">همگام‌سازی با بات اینستاگرام</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A516B]">
              برای استفاده قیمت‌ها و محصولات در پاسخ دایرکت، توکن ADMIN_TOKEN سرور را وصل کنید. در حالت ورود نمایشی، بدون اتصال ذخیره فقط در پیش‌نویس محلی داشبورد انجام می‌شود.
            </p>
          </div>
          {isBotApiConnected && !isConnectingApi ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#176B50]">اتصال امن به بات برقرار است.</span>
              <Button type="button" variant="secondary" size="sm" onClick={() => setBotApiToken('')}>
                قطع اتصال
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-8">
                <Input
                  label="توکن مدیریتی بات (ADMIN_TOKEN)"
                  type="password"
                  autoComplete="current-password"
                  value={apiTokenInput}
                  onChange={(event) => setApiTokenInput(event.target.value)}
                  placeholder="توکن تنظیم‌شده در .env سرور بات"
                  helperText="متفاوت از OPENAI_API_KEY است؛ فقط در حافظه نشست نگه داشته می‌شود."
                />
              </div>
              <div className="sm:col-span-4">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  className="w-full"
                  isLoading={isConnectingApi}
                  disabled={isConnectingApi || !apiTokenInput.trim()}
                  onClick={handleConnectBotApi}
                >
                  اتصال و بررسی
                </Button>
              </div>
            </div>
          )}
          {apiConnectionError && <p role="alert" className="text-xs text-[#8F2E3B]">{apiConnectionError}</p>}
        </div>

        <div className="divide-y divide-white/55">
          {draft.products.length === 0 ? (
            <p className="py-4 text-xs text-[#4A516B]">
              هنوز محصول یا خدمتی ثبت نشده است. اولین مورد را از فرم زیر اضافه کنید.
            </p>
          ) : (
            draft.products.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                  <input
                    type="text"
                    value={item.name}
                    maxLength={200}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        products: prev.products.map((p) =>
                          p.id === item.id ? { ...p, name: e.target.value } : p
                        ),
                      }))
                    }
                    className="bg-[#FFFDFA]/60 border border-white/75 rounded-xl px-3 py-2 text-sm font-semibold text-[#181E34] focus:outline-none focus:border-[#181E34]/40"
                  />
                  <input
                    type="text"
                    value={item.price ?? ''}
                    maxLength={100}
                    aria-label={`قیمت ${item.name}`}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        products: prev.products.map((p) =>
                          p.id === item.id ? { ...p, price: e.target.value } : p
                        ),
                      }))
                    }
                    placeholder="قیمت، مثلاً ۱٬۹۵۰٬۰۰۰ تومان"
                    className="bg-[#FFFDFA]/60 border border-white/75 rounded-xl px-3 py-2 text-xs text-[#4A516B] focus:outline-none focus:border-[#181E34]/40"
                  />
                  <input
                    type="text"
                    value={item.summary}
                    maxLength={1000}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        products: prev.products.map((p) =>
                          p.id === item.id ? { ...p, summary: e.target.value } : p
                        ),
                      }))
                    }
                    className="bg-[#FFFDFA]/60 border border-white/75 rounded-xl px-3 py-2 text-xs text-[#4A516B] focus:outline-none focus:border-[#181E34]/40"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(item.id)}
                  aria-label={`حذف ${item.name}`}
                  className="p-2 rounded-xl text-[#4A516B] hover:text-[#8F2E3B] hover:bg-white/60 transition-colors self-end sm:self-center cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add New Product Row */}
        <div className="pt-3 border-t border-white/55 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <Input
              label="عنوان محصول یا خدمت جدید"
              value={newProductName}
              maxLength={200}
              onChange={(e) => setNewProductName(e.target.value)}
              placeholder="مثلاً شومیز لینن سری بهار"
            />
          </div>
          <div className="sm:col-span-3">
            <Input
              label="قیمت محصول"
              value={newProductPrice}
              maxLength={100}
              onChange={(e) => setNewProductPrice(e.target.value)}
              placeholder="مثلاً ۱٬۹۵۰٬۰۰۰ تومان"
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              label="مشخصات محصول"
              value={newProductSummary}
              maxLength={1000}
              onChange={(e) => setNewProductSummary(e.target.value)}
              placeholder="مثلاً رنگ‌بندی کامل · سایز S تا XL"
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="w-full"
              icon={<Plus size={15} />}
              disabled={!newProductName.trim()}
              onClick={handleAddProduct}
            >
              افزودن
            </Button>
          </div>
        </div>
      </div>

      {/* Section 3: Shipping & Return Policies */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <h2 className="text-base font-bold text-[#181E34]">قوانین ارسال و بازگشت کالا</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Textarea
            label="شیوه و زمان‌بندی ارسال"
            rows={3}
            value={draft.shippingPolicy}
            onChange={(e) => setDraft({ ...draft, shippingPolicy: e.target.value })}
            placeholder="توضیح هزینه و مدت زمان تحویل در تهران و شهرستان‌ها..."
          />
          <Textarea
            label="شرایط تعویض و مرجوعی"
            rows={3}
            value={draft.returnPolicy}
            onChange={(e) => setDraft({ ...draft, returnPolicy: e.target.value })}
            placeholder="مدت زمان و شرایط پذیرش تعویض یا عودت وجه..."
          />
        </div>
      </div>

      {/* Section 4: Frequently Asked Questions */}
      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#181E34]">سوالات متداول مشتریان (FAQ)</h2>
            <p className="text-xs text-[#4A516B]">
              پرسش‌های پرتکرار دایرکت را با پاسخ دقیق ثبت کنید
            </p>
          </div>
          <span className="text-xs font-semibold text-[#3B6B70] tabular-nums">
            {toPersianDigits(draft.faqs.length)} پرسش
          </span>
        </div>

        <div className="space-y-3">
          {draft.faqs.map((faq) => (
            <div
              key={faq.id}
              className="glass-panel-subtle rounded-2xl p-4 space-y-2.5 flex items-start justify-between gap-3"
            >
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f) =>
                        f.id === faq.id ? { ...f, question: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full bg-[#FFFDFA]/70 border border-white/80 rounded-xl px-3 py-2 text-sm font-semibold text-[#181E34] focus:outline-none focus:border-[#181E34]/40"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f) =>
                        f.id === faq.id ? { ...f, answer: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full bg-[#FFFDFA]/70 border border-white/80 rounded-xl px-3 py-2 text-xs text-[#4A516B] leading-relaxed focus:outline-none focus:border-[#181E34]/40 resize-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveFaq(faq.id)}
                aria-label="حذف پرسش متداول"
                className="p-2 rounded-xl text-[#4A516B] hover:text-[#8F2E3B] hover:bg-white/65 transition-colors cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Add New FAQ */}
        <div className="pt-3 border-t border-white/55 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="پرسش جدید مشتری"
              value={newFaqQuestion}
              onChange={(e) => setNewFaqQuestion(e.target.value)}
              placeholder="مثلاً آیا پرداخت در محل دارید؟"
            />
            <Input
              label="پاسخ دقیق دستیار"
              value={newFaqAnswer}
              onChange={(e) => setNewFaqAnswer(e.target.value)}
              placeholder="توضیح کوتاه و دقیق پاسخ..."
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
              disabled={!newFaqQuestion.trim() || !newFaqAnswer.trim()}
              onClick={handleAddFaq}
            >
              افزودن به سوالات متداول
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky/Inline Save Bar */}
      <div className="flex items-center justify-end gap-3 pb-2">
        {isDirty && (
          <Button type="button" variant="secondary" size="md" onClick={() => setDraft(business)}>
            انصراف از تغییرات
          </Button>
        )}
        <Button type="submit" variant="primary" size="md" isLoading={isSaving} icon={<Save size={15} />}>
          ذخیره نهایی دانش کسب‌وکار
        </Button>
      </div>
    </form>
  );
};
