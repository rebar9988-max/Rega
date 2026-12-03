/**
 * CRM interface text. Kept beside the feature (not in the shared message catalogues) so the owner-only CRM never
 * touches the public catalogues; Sorani and English are complete, every other locale shows the English text
 * (right-to-left locales fall back to Sorani) until its own text is added here.
 */
type Dict = Record<string, string>;

const en: Dict = {
  title: "Rega24 CRM", subtitle: "Owner-only customer and business management",
  s_overview: "Overview", s_businesses: "Businesses", s_customers: "Customers", s_pipeline: "Sales pipeline", s_ads: "Advertising", s_invoices: "Payments & invoices", s_tasks: "Tasks & reminders",
  s_automation: "Automation", s_analytics: "Analytics & reports", s_tickets: "Support", s_notifications: "Notifications", s_audit: "Audit log",
  kpi_businesses: "Businesses", kpi_customers: "Customers", kpi_openDeals: "Open deals", kpi_pipeline: "Pipeline value", kpi_won: "Won value", kpi_ads: "Active ads", kpi_unpaid: "Unpaid invoices", kpi_paid: "Paid revenue",
  kpi_tasks: "Open tasks", kpi_tickets: "Open tickets", kpi_unread: "Unread notifications", growth: "New businesses per month", live: "Live data", empty: "Nothing here yet.", emptyHint: "Records you add or that the automation creates appear here.",
  add: "Add", save: "Save", cancel: "Cancel", edit: "Edit", delete: "Delete", confirmDelete: "Delete this record permanently?", search: "Search", filter: "Status", all: "All", apply: "Apply", back: "Back", page: "Page", of: "of", next: "Next", prev: "Previous", total: "Total",
  saved: "Saved.", deleted: "Deleted.", err_invalid: "A field is invalid", err_duplicate: "A record with this value already exists.", err_notfound: "Record not found.", err_forbidden: "Not allowed.",
  f_name: "Name", f_email: "Email", f_phone: "Phone", f_company: "Company", f_status: "Status", f_notes: "Notes", f_title: "Title", f_customerId: "Customer ID", f_stage: "Stage", f_valueCents: "Value", f_currency: "Currency",
  f_expectedCloseAt: "Expected close", f_businessId: "Business ID", f_startsAt: "Starts", f_endsAt: "Ends", f_budgetCents: "Budget", f_number: "Invoice number", f_dealId: "Deal ID", f_amountCents: "Amount", f_dueAt: "Due", f_paidAt: "Paid on",
  f_remindAt: "Remind at", f_subject: "Subject", f_priority: "Priority", f_body: "Details",
  v_lead: "Lead", v_active: "Active", v_inactive: "Inactive", v_qualified: "Qualified", v_proposal: "Proposal", v_negotiation: "Negotiation", v_won: "Won", v_lost: "Lost",
  v_draft: "Draft", v_paused: "Paused", v_expired: "Expired", v_sent: "Sent", v_paid: "Paid", v_overdue: "Overdue", v_void: "Void", v_open: "Open", v_done: "Done", v_pending: "Pending", v_resolved: "Resolved", v_closed: "Closed",
  v_low: "Low", v_normal: "Normal", v_high: "High", v_manual: "Manual", v_business: "From a listing",
  biz_hint: "Listings are read from the platform and are not changed here. A new listing becomes a customer lead automatically.", biz_status: "Listing status", biz_inCrm: "In CRM", biz_notInCrm: "Not in CRM", biz_add: "Add as customer",
  pipe_move: "Move to", pipe_new: "New deal", pipe_value: "Pipeline",
  auto_title: "Automation Center", auto_runAll: "Run all jobs now", auto_run: "Run", auto_job: "Job", auto_key: "Period key", auto_status: "Status", auto_attempts: "Attempts", auto_started: "Started", auto_error: "Error", auto_retry: "Next retry", auto_never: "The scheduler has not run yet.",
  auto_health_ok: "Scheduler healthy", auto_health_stale: "Scheduler is late", auto_health_never: "No run yet", auto_lastOk: "Last successful run", auto_failed: "Failed runs", auto_noRuns: "No job has run yet.",
  auto_ran: "Jobs finished", auto_policy: "Runs every 15 minutes on Cloudflare Cron Triggers. Each job runs once per period and failed jobs are retried with back-off. No AI and no paid service is used.",
  job_businesses_sync: "Register new businesses", job_ads_expiry: "Advertisement expiry notices", job_tasks_reminders: "Task reminders", job_invoices_overdue: "Overdue invoice follow-up",
  job_reports_daily: "Daily report", job_reports_weekly: "Weekly report", job_reports_monthly: "Monthly report", job_health_check: "Health check",
  an_title: "Analytics & reports", an_generate: "Generate reports now", an_reports: "Stored reports", an_period: "Period", an_created: "Created", an_none: "No report has been generated yet.",
  an_daily: "Daily", an_weekly: "Weekly", an_monthly: "Monthly", an_deals: "Deals by stage", an_revenue: "Revenue",
  r_newBusinesses: "New businesses", r_newCustomers: "New customers", r_newDeals: "New deals", r_wonDeals: "Deals won", r_newTickets: "New tickets", r_resolvedTickets: "Resolved tickets", r_paidCents: "Paid invoices",
  n_title: "Notifications", n_markAll: "Mark all read", n_markRead: "Mark read", n_unread: "Unread",
  n_business_new: "New business registered", n_ad_expiring: "Advertisement ends soon", n_ad_expired: "Advertisement expired", n_task_reminder: "Task reminder", n_invoice_overdue: "Invoice overdue", n_job_failed: "Automation job failed", n_job_failing: "Jobs are failing",
  audit_title: "Audit log", audit_hint: "Every change made in the CRM and by its automation.", audit_when: "When", audit_who: "Who", audit_action: "Action", audit_entity: "Record", audit_system: "Automation",
};

const ckb: Dict = {
  title: "CRM ی Rega24", subtitle: "بەڕێوەبردنی کڕیار و بازرگانی — تەنها بۆ خاوەنی پڕۆژە",
  s_overview: "گشتی", s_businesses: "بازرگانییەکان", s_customers: "کڕیاران", s_pipeline: "بەدواداچوونی فرۆشتن", s_ads: "ڕیکلام", s_invoices: "پارەدان و فاکتور", s_tasks: "ئەرک و بیرخستنەوە",
  s_automation: "ئۆتۆماتیک", s_analytics: "ئامار و ڕاپۆرت", s_tickets: "پشتیوانی", s_notifications: "ئاگادارکردنەوە", s_audit: "تۆماری چالاکی",
  kpi_businesses: "بازرگانی", kpi_customers: "کڕیار", kpi_openDeals: "مامەڵەی کراوە", kpi_pipeline: "بەهای پایپلاین", kpi_won: "بەهای بردراو", kpi_ads: "ڕیکلامی چالاک", kpi_unpaid: "فاکتوری نەدراو", kpi_paid: "داهاتی دراو",
  kpi_tasks: "ئەرکی کراوە", kpi_tickets: "داواکاری پشتیوانی", kpi_unread: "ئاگادارکردنەوەی نەخوێندراو", growth: "بازرگانیی نوێ بە پێی مانگ", live: "داتای ڕاستەقینە", empty: "هێشتا هیچ نییە.", emptyHint: "ئەو تۆمارانەی تۆ زیادیان دەکەیت یان ئۆتۆماتیک دروستیان دەکات لێرە دەردەکەون.",
  add: "زیادکردن", save: "پاشەکەوتکردن", cancel: "پاشگەزبوونەوە", edit: "دەستکاری", delete: "سڕینەوە", confirmDelete: "ئەم تۆمارە بۆ هەمیشە بسڕدرێتەوە؟", search: "گەڕان", filter: "دۆخ", all: "هەموو", apply: "جێبەجێکردن", back: "گەڕانەوە", page: "پەڕە", of: "لە", next: "دواتر", prev: "پێشوو", total: "کۆی گشتی",
  saved: "پاشەکەوت کرا.", deleted: "سڕایەوە.", err_invalid: "یەکێک لە خانەکان نادروستە", err_duplicate: "تۆمارێک بەم بەهایە پێشتر هەیە.", err_notfound: "تۆمار نەدۆزرایەوە.", err_forbidden: "ڕێگەپێدراو نییە.",
  f_name: "ناو", f_email: "ئیمەیڵ", f_phone: "تەلەفۆن", f_company: "کۆمپانیا", f_status: "دۆخ", f_notes: "تێبینی", f_title: "ناونیشان", f_customerId: "ژمارەی کڕیار", f_stage: "قۆناغ", f_valueCents: "بەها", f_currency: "دراو",
  f_expectedCloseAt: "کۆتاییهاتنی چاوەڕوانکراو", f_businessId: "ژمارەی بازرگانی", f_startsAt: "دەستپێک", f_endsAt: "کۆتایی", f_budgetCents: "بودجە", f_number: "ژمارەی فاکتور", f_dealId: "ژمارەی مامەڵە", f_amountCents: "بڕ", f_dueAt: "کاتی دان", f_paidAt: "ڕۆژی دان",
  f_remindAt: "بیرخستنەوە لە", f_subject: "بابەت", f_priority: "گرنگی", f_body: "وردەکاری",
  v_lead: "ئەگەری کڕیار", v_active: "چالاک", v_inactive: "ناچالاک", v_qualified: "شیاو", v_proposal: "پێشنیار", v_negotiation: "دانوستان", v_won: "بردراو", v_lost: "لەدەستچوو",
  v_draft: "پێشنووس", v_paused: "وەستێنراو", v_expired: "بەسەرچوو", v_sent: "نێردراو", v_paid: "دراو", v_overdue: "دواکەوتوو", v_void: "هەڵوەشاوە", v_open: "کراوە", v_done: "تەواو", v_pending: "چاوەڕوان", v_resolved: "چارەسەرکراو", v_closed: "داخراو",
  v_low: "کەم", v_normal: "ئاسایی", v_high: "بەرز", v_manual: "دەستی", v_business: "لە لیستی بازرگانییەوە",
  biz_hint: "بازرگانییەکان لە پلاتفۆڕمەوە دەخوێنرێنەوە و لێرە ناگۆڕدرێن. بازرگانییەکی نوێ خۆکار دەبێتە ئەگەری کڕیار.", biz_status: "دۆخی بازرگانی", biz_inCrm: "لە CRM دایە", biz_notInCrm: "لە CRM دا نییە", biz_add: "زیادکردن وەک کڕیار",
  pipe_move: "گواستنەوە بۆ", pipe_new: "مامەڵەی نوێ", pipe_value: "پایپلاین",
  auto_title: "ناوەندی ئۆتۆماتیک", auto_runAll: "هەموو ئەرکەکان ئێستا جێبەجێ بکە", auto_run: "جێبەجێکردن", auto_job: "ئەرک", auto_key: "کلیلی ماوە", auto_status: "دۆخ", auto_attempts: "هەوڵەکان", auto_started: "دەستپێکرا", auto_error: "هەڵە", auto_retry: "هەوڵی داهاتوو", auto_never: "کاتبەندەکە هێشتا کاری نەکردووە.",
  auto_health_ok: "کاتبەندەکە ساغە", auto_health_stale: "کاتبەندەکە دواکەوتووە", auto_health_never: "هێشتا کاری نەکردووە", auto_lastOk: "دوایین جێبەجێکردنی سەرکەوتوو", auto_failed: "جێبەجێکردنی سەرنەکەوتوو", auto_noRuns: "هێشتا هیچ ئەرکێک جێبەجێ نەکراوە.",
  auto_ran: "ئەرکە تەواوبووەکان", auto_policy: "هەر ١٥ خولەک لە Cloudflare Cron Triggers کار دەکات. هەر ئەرکێک بۆ هەر ماوەیەک تەنها یەکجار جێبەجێ دەبێت و ئەرکە سەرنەکەوتووەکان دووبارە هەوڵ دەدرێنەوە. AI و خزمەتگوزاریی پارەدار بەکارنایەت.",
  job_businesses_sync: "تۆمارکردنی بازرگانییە نوێیەکان", job_ads_expiry: "ئاگادارکردنەوەی بەسەرچوونی ڕیکلام", job_tasks_reminders: "بیرخستنەوەی ئەرک", job_invoices_overdue: "بەدواداچوونی فاکتوری دواکەوتوو",
  job_reports_daily: "ڕاپۆرتی ڕۆژانە", job_reports_weekly: "ڕاپۆرتی هەفتانە", job_reports_monthly: "ڕاپۆرتی مانگانە", job_health_check: "پشکنینی ساغی",
  an_title: "ئامار و ڕاپۆرت", an_generate: "ڕاپۆرتەکان ئێستا دروست بکە", an_reports: "ڕاپۆرتە پاشەکەوتکراوەکان", an_period: "ماوە", an_created: "دروستکراوە", an_none: "هێشتا هیچ ڕاپۆرتێک دروست نەکراوە.",
  an_daily: "ڕۆژانە", an_weekly: "هەفتانە", an_monthly: "مانگانە", an_deals: "مامەڵەکان بە پێی قۆناغ", an_revenue: "داهات",
  r_newBusinesses: "بازرگانیی نوێ", r_newCustomers: "کڕیاری نوێ", r_newDeals: "مامەڵەی نوێ", r_wonDeals: "مامەڵەی بردراو", r_newTickets: "داواکاریی نوێی پشتیوانی", r_resolvedTickets: "داواکاریی چارەسەرکراو", r_paidCents: "فاکتوری دراو",
  n_title: "ئاگادارکردنەوەکان", n_markAll: "هەموو وەک خوێندراو", n_markRead: "وەک خوێندراو", n_unread: "نەخوێندراو",
  n_business_new: "بازرگانییەکی نوێ تۆمار کرا", n_ad_expiring: "ڕیکلام بەم زووانە تەواو دەبێت", n_ad_expired: "ڕیکلام بەسەرچوو", n_task_reminder: "بیرخستنەوەی ئەرک", n_invoice_overdue: "فاکتور دواکەوتووە", n_job_failed: "ئەرکی ئۆتۆماتیک سەرنەکەوت", n_job_failing: "ئەرکەکان سەرناکەون",
  audit_title: "تۆماری چالاکی", audit_hint: "هەموو گۆڕانکارییەک لە CRM و ئۆتۆماتیکەکەیدا.", audit_when: "کات", audit_who: "کێ", audit_action: "کردار", audit_entity: "تۆمار", audit_system: "ئۆتۆماتیک",
};

const DICTS: Record<string, Dict> = { en, ckb };

/** Translator for a locale: own text, else Sorani for right-to-left locales, else English. */
export function crmT(locale: string, rtl = false): (key: string) => string {
  const own = DICTS[locale];
  const fallback = rtl ? ckb : en;
  return (key) => own?.[key] ?? fallback[key] ?? en[key] ?? key;
}

export const CRM_KEYS: string[] = Object.keys(en);
export const CRM_DICTS = DICTS;
