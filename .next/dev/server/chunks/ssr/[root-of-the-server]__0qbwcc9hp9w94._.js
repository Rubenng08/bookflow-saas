module.exports=[(()=>{"use strict";return["[project]/src/app/book/page.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>BookPage,
    "dynamic",
    ()=>dynamic,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/time.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/auth/session.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/settings.service.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$booking$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/booking.service.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$site$2d$header$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/site/site-header.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$booking$2f$booking$2d$wizard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/booking/booking-wizard.tsx [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
const dynamic = "force-dynamic";
const metadata = {
    title: "Reservar cita"
};
async function BookPage({ searchParams }) {
    const params = await searchParams;
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const [services, staff, user] = await Promise.all([
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].service.findMany({
            where: {
                isActive: true
            },
            orderBy: {
                name: "asc"
            }
        }),
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].staff.findMany({
            where: {
                isActive: true
            },
            orderBy: {
                createdAt: "asc"
            }
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAuthUser"])()
    ]);
    let rescheduleOf;
    if (params.reschedule) {
        if (!user) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/login?next=${encodeURIComponent(`/book?reschedule=${params.reschedule}`)}`);
        }
        try {
            const booking = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$booking$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getBookingForActor"])(user, params.reschedule);
            rescheduleOf = {
                id: booking.id,
                serviceId: booking.serviceId,
                serviceName: booking.service.name,
                startsAt: booking.startsAt.toISOString(),
                staffName: booking.staff.name
            };
        } catch  {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])();
        }
    }
    const todayStr = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dateStrInZone"])(new Date(), settings.timezone);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex min-h-screen flex-col bg-slate-50",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$site$2d$header$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SiteHeader"], {
                businessName: settings.name
            }, void 0, false, {
                fileName: "[project]/src/app/book/page.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mb-8",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-3xl font-bold tracking-tight text-slate-900",
                                children: rescheduleOf ? "Reprogramar cita" : "Reserva tu cita"
                            }, void 0, false, {
                                fileName: "[project]/src/app/book/page.tsx",
                                lineNumber: 53,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-2 text-slate-600",
                                children: "Disponibilidad en tiempo real — si un hueco aparece, está libre de verdad."
                            }, void 0, false, {
                                fileName: "[project]/src/app/book/page.tsx",
                                lineNumber: 54,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/book/page.tsx",
                        lineNumber: 52,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$booking$2f$booking$2d$wizard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["BookingWizard"], {
                        services: services.map((s)=>({
                                id: s.id,
                                name: s.name,
                                description: s.description,
                                durationMinutes: s.durationMinutes,
                                priceCents: s.priceCents,
                                paymentPolicy: s.paymentPolicy,
                                depositCents: s.depositCents,
                                color: s.color
                            })),
                        staff: staff.map((s)=>({
                                id: s.id,
                                name: s.name,
                                title: s.title,
                                color: s.color
                            })),
                        tz: settings.timezone,
                        currency: settings.currency,
                        authed: Boolean(user),
                        paymentsMode: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].paymentsMode,
                        todayStr: todayStr,
                        initial: {
                            serviceId: params.service,
                            startsAt: params.t,
                            staffId: params.staff
                        },
                        rescheduleOf: rescheduleOf
                    }, void 0, false, {
                        fileName: "[project]/src/app/book/page.tsx",
                        lineNumber: 56,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/book/page.tsx",
                lineNumber: 51,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/book/page.tsx",
        lineNumber: 49,
        columnNumber: 5
    }, this);
}
}),"[project]/src/components/booking/booking-wizard.tsx [app-rsc] (client reference proxy)",((__turbopack_context__) => {


__turbopack_context__.s([
    "BookingWizard",
    ()=>BookingWizard
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const BookingWizard = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call BookingWizard() from the server but BookingWizard is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/components/booking/booking-wizard.tsx", "BookingWizard");
}),"[project]/src/components/booking/booking-wizard.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$booking$2f$booking$2d$wizard$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/src/components/booking/booking-wizard.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$booking$2f$booking$2d$wizard$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),"[project]/src/components/site/logout-button.tsx [app-rsc] (client reference proxy)",((__turbopack_context__) => {


__turbopack_context__.s([
    "LogoutButton",
    ()=>LogoutButton
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const LogoutButton = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call LogoutButton() from the server but LogoutButton is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/src/components/site/logout-button.tsx", "LogoutButton");
}),"[project]/src/components/site/logout-button.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$logout$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/src/components/site/logout-button.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$logout$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),"[project]/src/components/site/site-header.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SiteHeader",
    ()=>SiteHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/auth/session.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$logout$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/site/logout-button.tsx [app-rsc] (ecmascript)");
;
;
;
;
async function SiteHeader({ businessName }) {
    const user = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getAuthUser"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                    href: "/",
                    className: "flex items-center gap-2.5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 font-bold text-white",
                            children: "EV"
                        }, void 0, false, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 12,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "hidden text-lg font-semibold tracking-tight text-slate-900 sm:block",
                            children: businessName
                        }, void 0, false, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 13,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/site/site-header.tsx",
                    lineNumber: 11,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                    className: "flex items-center gap-1 sm:gap-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                            href: "/#servicios",
                            className: "hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block",
                            children: "Servicios"
                        }, void 0, false, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 16,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                            href: "/#como-funciona",
                            className: "hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block",
                            children: "Cómo funciona"
                        }, void 0, false, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 19,
                            columnNumber: 11
                        }, this),
                        user ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                user.role === "ADMIN" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/admin",
                                    className: "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                                    children: "Panel"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/site/site-header.tsx",
                                    lineNumber: 25,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/dashboard",
                                    className: "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                                    children: "Mis citas"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/site/site-header.tsx",
                                    lineNumber: 29,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$site$2f$logout$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["LogoutButton"], {}, void 0, false, {
                                    fileName: "[project]/src/components/site/site-header.tsx",
                                    lineNumber: 32,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 23,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/login",
                                    className: "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                                    children: "Iniciar sesión"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/site/site-header.tsx",
                                    lineNumber: 36,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/book",
                                    className: "inline-flex h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800",
                                    children: "Reservar cita"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/site/site-header.tsx",
                                    lineNumber: 39,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/site/site-header.tsx",
                            lineNumber: 35,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/site/site-header.tsx",
                    lineNumber: 15,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/site/site-header.tsx",
            lineNumber: 10,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/site/site-header.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, this);
}
}),"[project]/src/lib/constants.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Domain constants. Enum-like string values are stored as TEXT in the
 * database (SQLite has no enums) and validated with these sets + zod.
 */ __turbopack_context__.s([
    "ACTIVE_BOOKING_STATUSES",
    ()=>ACTIVE_BOOKING_STATUSES,
    "BOOKING_STATUSES",
    ()=>BOOKING_STATUSES,
    "BOOKING_STATUS_LABELS",
    ()=>BOOKING_STATUS_LABELS,
    "BOOKING_TRANSITIONS",
    ()=>BOOKING_TRANSITIONS,
    "NOTIFICATION_TYPES",
    ()=>NOTIFICATION_TYPES,
    "PAYMENT_POLICIES",
    ()=>PAYMENT_POLICIES,
    "PAYMENT_POLICY_LABELS",
    ()=>PAYMENT_POLICY_LABELS,
    "PAYMENT_PROVIDERS",
    ()=>PAYMENT_PROVIDERS,
    "PAYMENT_RECORD_STATUSES",
    ()=>PAYMENT_RECORD_STATUSES,
    "PAYMENT_STATUSES",
    ()=>PAYMENT_STATUSES,
    "PAYMENT_STATUS_LABELS",
    ()=>PAYMENT_STATUS_LABELS,
    "PAYMENT_TYPES",
    ()=>PAYMENT_TYPES,
    "ROLES",
    ()=>ROLES,
    "ROLE_LABELS",
    ()=>ROLE_LABELS
]);
const BOOKING_STATUSES = [
    "PENDING",
    "CONFIRMED",
    "CANCELLED",
    "COMPLETED",
    "NO_SHOW"
];
const ACTIVE_BOOKING_STATUSES = [
    "PENDING",
    "CONFIRMED"
];
const PAYMENT_STATUSES = [
    "UNPAID",
    "PENDING",
    "PAID",
    "REFUNDED"
];
const PAYMENT_POLICIES = [
    "NONE",
    "DEPOSIT",
    "FULL"
];
const PAYMENT_TYPES = [
    "DEPOSIT",
    "FULL"
];
const PAYMENT_PROVIDERS = [
    "TEST",
    "STRIPE"
];
const PAYMENT_RECORD_STATUSES = [
    "PENDING",
    "PAID",
    "REFUNDED",
    "FAILED"
];
const NOTIFICATION_TYPES = [
    "BOOKING_CREATED",
    "BOOKING_CONFIRMED",
    "BOOKING_CANCELLED",
    "BOOKING_RESCHEDULED",
    "BOOKING_REMINDER",
    "PAYMENT_RECEIVED",
    "PAYMENT_REFUNDED"
];
const ROLES = [
    "CLIENT",
    "ADMIN"
];
const BOOKING_STATUS_LABELS = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmada",
    CANCELLED: "Cancelada",
    COMPLETED: "Completada",
    NO_SHOW: "No asistió"
};
const PAYMENT_STATUS_LABELS = {
    UNPAID: "Pendiente en centro",
    PENDING: "Pago pendiente",
    PAID: "Pagado",
    REFUNDED: "Reembolsado"
};
const PAYMENT_POLICY_LABELS = {
    NONE: "Pago en el centro",
    DEPOSIT: "Señal requerida",
    FULL: "Pago total online"
};
const ROLE_LABELS = {
    CLIENT: "Cliente",
    ADMIN: "Administración"
};
const BOOKING_TRANSITIONS = {
    PENDING: [
        "CONFIRMED",
        "CANCELLED",
        "COMPLETED",
        "NO_SHOW"
    ],
    CONFIRMED: [
        "CANCELLED",
        "COMPLETED",
        "NO_SHOW"
    ],
    CANCELLED: [],
    COMPLETED: [],
    NO_SHOW: []
};
}),"[project]/src/lib/db.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "prisma",
    ()=>prisma
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs, [project]/node_modules/@prisma/client)");
;
const globalForPrisma = globalThis;
const prisma = globalForPrisma.prisma ?? new __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__["PrismaClient"]();
if ("TURBOPACK compile-time truthy", 1) globalForPrisma.prisma = prisma;
}),"[project]/src/lib/env.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "env",
    ()=>env
]);
/**
 * Environment access with fail-fast in production and safe dev defaults.
 * Pure module: no imports (safe for edge middleware).
 */ function requiredInProd(name, fallback) {
    const value = process.env[name];
    if (value && value.length > 0) return value;
    // Lazily evaluated: throws on first runtime access, never at build time
    // (Next.js evaluates route modules while collecting page data).
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return fallback;
}
const rawPaymentsMode = process.env.PAYMENTS_MODE;
const paymentsMode = rawPaymentsMode === "disabled" || rawPaymentsMode === "test" || rawPaymentsMode === "stripe" ? rawPaymentsMode : "test";
const env = {
    isProduction: ("TURBOPACK compile-time value", "development") === "production",
    /** SQLite in dev, PostgreSQL in the cloud. */ isSqlite: (process.env.DATABASE_URL ?? "file:./dev.db").startsWith("file:"),
    appUrl: (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
    // Secrets are lazy getters: validated on first use at runtime, so a
    // production build never crashes for missing env vars.
    get authSecret () {
        return requiredInProd("AUTH_SECRET", "dev-insecure-auth-secret");
    },
    paymentsMode,
    get paymentsWebhookSecret () {
        return requiredInProd("PAYMENTS_WEBHOOK_SECRET", "whsec_dev");
    },
    stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
    notificationsMode: process.env.NOTIFICATIONS_MODE === "email" ? "email" : "test",
    notificationsFrom: process.env.NOTIFICATIONS_FROM_EMAIL ?? "BookFlow <no-reply@localhost>",
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    get cronSecret () {
        return requiredInProd("CRON_SECRET", "dev-cron-secret");
    }
};
}),"[project]/src/lib/money.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/** Money helpers. Amounts are always integer cents. */ __turbopack_context__.s([
    "formatCents",
    ()=>formatCents,
    "parseEurosToCents",
    ()=>parseEurosToCents
]);
function formatCents(cents, currency = "EUR") {
    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency,
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2
    }).format(cents / 100);
}
function parseEurosToCents(input) {
    const cleaned = input.replace(",", ".").trim();
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
    return Math.round(Number(cleaned) * 100);
}
}),"[project]/src/lib/refs.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "generateReference",
    ()=>generateReference
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
/** Unambiguous alphabet (no I, L, O, 0, 1). */ const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function generateReference(prefix = "BF") {
    const bytes = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(6);
    let out = "";
    for (const b of bytes)out += ALPHABET[b % ALPHABET.length];
    return `${prefix}-${out}`;
}
}),"[project]/src/lib/time.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Timezone-aware date helpers.
 *
 * All instants are stored as UTC. The business operates in a wall-clock
 * timezone (default Europe/Madrid) configured in BusinessSettings.
 * Pure module: safe to import from both server and client components.
 */ __turbopack_context__.s([
    "FALLBACK_TIMEZONE",
    ()=>FALLBACK_TIMEZONE,
    "WEEKDAYS_MON_FIRST",
    ()=>WEEKDAYS_MON_FIRST,
    "WEEKDAY_LABELS",
    ()=>WEEKDAY_LABELS,
    "dateStrInZone",
    ()=>dateStrInZone,
    "dateStrPlusDays",
    ()=>dateStrPlusDays,
    "dayRangeUtc",
    ()=>dayRangeUtc,
    "fmtDateLong",
    ()=>fmtDateLong,
    "fmtDateShort",
    ()=>fmtDateShort,
    "fmtDateTime",
    ()=>fmtDateTime,
    "fmtTime",
    ()=>fmtTime,
    "formatMinutesOfDay",
    ()=>formatMinutesOfDay,
    "intervalsOverlap",
    ()=>intervalsOverlap,
    "minutesOfDay",
    ()=>minutesOfDay,
    "minutesOfDayInZone",
    ()=>minutesOfDayInZone,
    "weekdayOfDateStr",
    ()=>weekdayOfDateStr,
    "zonedTimeToUtc",
    ()=>zonedTimeToUtc
]);
const FALLBACK_TIMEZONE = "Europe/Madrid";
function zonedParts(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    }).formatToParts(date);
    const map = {};
    for (const p of parts)if (p.type !== "literal") map[p.type] = Number(p.value);
    return {
        year: map.year,
        month: map.month,
        day: map.day,
        hour: map.hour,
        minute: map.minute
    };
}
/** Offset (ms) of the wall clock in `timeZone` at the given instant. */ function tzOffsetMs(date, timeZone) {
    const p = zonedParts(date, timeZone);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0);
    return asUtc - date.getTime();
}
function zonedTimeToUtc(dateStr, minutesOfDay, timeZone) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const guess = Date.UTC(y, m - 1, d, Math.floor(minutesOfDay / 60), minutesOfDay % 60);
    const off1 = tzOffsetMs(new Date(guess), timeZone);
    const ts = guess - off1;
    const off2 = tzOffsetMs(new Date(ts), timeZone);
    return new Date(off2 === off1 ? ts : guess - off2);
}
function dateStrInZone(date, timeZone) {
    const p = zonedParts(date, timeZone);
    return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}
function minutesOfDayInZone(date, timeZone) {
    const p = zonedParts(date, timeZone);
    return p.hour * 60 + p.minute;
}
function weekdayOfDateStr(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
function dateStrPlusDays(dateStr, days) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function minutesOfDay(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
}
function formatMinutesOfDay(minutes) {
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
function dayRangeUtc(dateStr, timeZone) {
    const start = zonedTimeToUtc(dateStr, 0, timeZone);
    const end = zonedTimeToUtc(dateStrPlusDays(dateStr, 1), 0, timeZone);
    return {
        start,
        end
    };
}
function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
    return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}
function fmtTime(date, timeZone) {
    return new Intl.DateTimeFormat("es-ES", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).format(date);
}
function fmtDateLong(date, timeZone) {
    return new Intl.DateTimeFormat("es-ES", {
        timeZone,
        weekday: "long",
        day: "numeric",
        month: "long"
    }).format(date);
}
function fmtDateShort(date, timeZone) {
    return new Intl.DateTimeFormat("es-ES", {
        timeZone,
        day: "numeric",
        month: "short"
    }).format(date);
}
function fmtDateTime(date, timeZone) {
    return `${fmtDateShort(date, timeZone)} · ${fmtTime(date, timeZone)}`;
}
const WEEKDAY_LABELS = [
    "domingo",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado"
];
const WEEKDAYS_MON_FIRST = [
    1,
    2,
    3,
    4,
    5,
    6,
    0
];
}),"[project]/src/server/auth/session.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "assertOwnership",
    ()=>assertOwnership,
    "assertRole",
    ()=>assertRole,
    "endSession",
    ()=>endSession,
    "getAuthUser",
    ()=>getAuthUser,
    "requireAdmin",
    ()=>requireAdmin,
    "requireUser",
    ()=>requireUser,
    "startSession",
    ()=>startSession
]);
/**
 * Session helpers for server components and route handlers.
 * Edge middleware uses token.ts directly (no Prisma there).
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/http/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/auth/token.ts [app-rsc] (ecmascript)");
;
;
;
;
async function getAuthUser(req) {
    const token = req?.cookies.get(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_COOKIE"])?.value ?? (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])()).get(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_COOKIE"])?.value;
    if (!token) return null;
    const claims = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifySessionToken"])(token);
    if (!claims) return null;
    const user = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].user.findUnique({
        where: {
            id: claims.sub
        },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            phone: true,
            isActive: true
        }
    });
    if (!user || !user.isActive) return null;
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone
    };
}
async function requireUser(req) {
    const user = await getAuthUser(req);
    if (!user) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["unauthorized"])();
    return user;
}
async function requireAdmin(req) {
    const user = await requireUser(req);
    if (user.role !== "ADMIN") throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forbidden"])("Esta sección es solo para administración.");
    return user;
}
function assertOwnership(ownerId, user) {
    if (user.role !== "ADMIN" && ownerId !== user.id) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forbidden"])("No puedes acceder a este recurso.");
    }
}
function assertRole(role, expected) {
    if (role !== expected) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forbidden"])();
}
async function startSession(res, user) {
    const token = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signSessionToken"])({
        sub: user.id,
        role: user.role,
        name: user.name
    });
    res.cookies.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_COOKIE"], token, {
        httpOnly: true,
        sameSite: "lax",
        secure: ("TURBOPACK compile-time value", "development") === "production",
        path: "/",
        maxAge: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_MAX_AGE"]
    });
}
async function endSession(res) {
    res.cookies.set(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$token$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_COOKIE"], "", {
        httpOnly: true,
        path: "/",
        maxAge: 0
    });
}
}),"[project]/src/server/auth/token.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SESSION_COOKIE",
    ()=>SESSION_COOKIE,
    "SESSION_MAX_AGE",
    ()=>SESSION_MAX_AGE,
    "signSessionToken",
    ()=>signSessionToken,
    "verifySessionToken",
    ()=>verifySessionToken
]);
/**
 * JWT session tokens (HS256 via jose).
 *
 * Kept free of Prisma / next imports so it can also run in edge middleware.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jose$2f$dist$2f$node$2f$esm$2f$jwt$2f$sign$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jose/dist/node/esm/jwt/sign.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jose$2f$dist$2f$node$2f$esm$2f$jwt$2f$verify$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jose/dist/node/esm/jwt/verify.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/env.ts [app-rsc] (ecmascript)");
;
;
const SESSION_COOKIE = "bf_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const secret = ()=>new TextEncoder().encode(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].authSecret);
async function signSessionToken(claims) {
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jose$2f$dist$2f$node$2f$esm$2f$jwt$2f$sign$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SignJWT"]({
        role: claims.role,
        name: claims.name
    }).setProtectedHeader({
        alg: "HS256"
    }).setSubject(claims.sub).setIssuedAt().setExpirationTime(`${SESSION_MAX_AGE}s`).sign(secret());
}
async function verifySessionToken(token) {
    try {
        const { payload } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jose$2f$dist$2f$node$2f$esm$2f$jwt$2f$verify$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jwtVerify"])(token, secret());
        if (!payload.sub || payload.role !== "CLIENT" && payload.role !== "ADMIN") return null;
        return {
            sub: payload.sub,
            role: payload.role,
            name: typeof payload.name === "string" ? payload.name : ""
        };
    } catch  {
        return null;
    }
}
}),"[project]/src/server/http/errors.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/** Typed HTTP error with machine-readable code. Central error envelope. */ __turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "badRequest",
    ()=>badRequest,
    "conflict",
    ()=>conflict,
    "forbidden",
    ()=>forbidden,
    "notFound",
    ()=>notFound,
    "tooMany",
    ()=>tooMany,
    "unauthorized",
    ()=>unauthorized
]);
class ApiError extends Error {
    status;
    code;
    details;
    constructor(status, code, message, details){
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
const badRequest = (code, message, details)=>new ApiError(400, code, message, details);
const unauthorized = (message = "Debes iniciar sesión.")=>new ApiError(401, "UNAUTHORIZED", message);
const forbidden = (message = "No tienes permisos para esta acción.")=>new ApiError(403, "FORBIDDEN", message);
const notFound = (message = "Recurso no encontrado.")=>new ApiError(404, "NOT_FOUND", message);
const conflict = (code, message, details)=>new ApiError(409, code, message, details);
const tooMany = (message = "Demasiadas peticiones. Inténtalo de nuevo en unos minutos.")=>new ApiError(429, "RATE_LIMITED", message);
}),"[project]/src/server/services/availability.service.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Availability engine.
 *
 * A slot is truly available for (service, staff, start) when:
 *  1. start + duration + buffer fits inside one of the staff's schedule
 *     windows for that weekday (buffer must also fit inside the window),
 *  2. it does not overlap any active booking (PENDING/CONFIRMED) of that
 *     staff — those block [startsAt, endsAt] which already includes buffer,
 *  3. it does not overlap a time-off block (staff-specific or business-wide),
 *  4. it starts at least `minBookingNoticeMinutes` in the future.
 *
 * The pure function below is the single source of truth: it is used by the
 * public availability endpoint AND re-executed inside the booking creation
 * transaction (see booking.service.ts).
 */ __turbopack_context__.s([
    "computeStaffStartTimes",
    ()=>computeStaffStartTimes,
    "findAvailableStaff",
    ()=>findAvailableStaff,
    "getAvailability",
    ()=>getAvailability
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/constants.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/time.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/http/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/settings.service.ts [app-rsc] (ecmascript)");
;
;
;
;
;
function computeStaffStartTimes(params) {
    const { dateStr, timeZone, stepMinutes, minNoticeMs, now, windows, blocks, service } = params;
    const weekday = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["weekdayOfDateStr"])(dateStr);
    const blockedMinutes = service.durationMinutes + service.bufferMinutes;
    const earliest = now.getTime() + minNoticeMs;
    const slots = [];
    for (const w of windows.filter((w)=>w.dayOfWeek === weekday)){
        const open = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["minutesOfDay"])(w.startTime);
        const close = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["minutesOfDay"])(w.endTime);
        for(let t = open; t + blockedMinutes <= close; t += stepMinutes){
            const start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedTimeToUtc"])(dateStr, t, timeZone);
            if (start.getTime() < earliest) continue;
            const end = new Date(start.getTime() + blockedMinutes * 60_000);
            const clashes = blocks.some((b)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["intervalsOverlap"])(start, end, b.startsAt, b.endsAt));
            if (!clashes) slots.push(start.getTime());
        }
    }
    return slots.map((ts)=>new Date(ts)).sort((a, b)=>a.getTime() - b.getTime());
}
/** Loads everything needed to compute one wall-clock day for a set of staff. */ async function loadDayContext(db, args) {
    const { staffIds, dateStr } = args;
    const weekday = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["weekdayOfDateStr"])(dateStr);
    const { start, end } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dayRangeUtc"])(dateStr, args.timeZone);
    const [staff, schedules, timeOff, bookings] = await Promise.all([
        db.staff.findMany({
            where: {
                id: {
                    in: staffIds
                },
                isActive: true
            },
            select: {
                id: true,
                name: true
            }
        }),
        db.scheduleSlot.findMany({
            where: {
                staffId: {
                    in: staffIds
                },
                dayOfWeek: weekday
            }
        }),
        db.timeOff.findMany({
            where: {
                OR: [
                    {
                        staffId: {
                            in: staffIds
                        }
                    },
                    {
                        staffId: null
                    }
                ],
                startsAt: {
                    lt: end
                },
                endsAt: {
                    gt: start
                }
            },
            select: {
                staffId: true,
                startsAt: true,
                endsAt: true
            }
        }),
        db.booking.findMany({
            where: {
                staffId: {
                    in: staffIds
                },
                status: {
                    in: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"]
                },
                startsAt: {
                    lt: end
                },
                endsAt: {
                    gt: start
                }
            },
            select: {
                staffId: true,
                startsAt: true,
                endsAt: true
            }
        })
    ]);
    const windowsByStaff = new Map();
    const blocksByStaff = new Map();
    const staffById = new Map();
    for (const s of staff){
        staffById.set(s.id, s);
        windowsByStaff.set(s.id, []);
        blocksByStaff.set(s.id, []);
    }
    for (const slot of schedules){
        windowsByStaff.get(slot.staffId)?.push({
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime
        });
    }
    for (const b of bookings){
        blocksByStaff.get(b.staffId)?.push({
            startsAt: b.startsAt,
            endsAt: b.endsAt
        });
    }
    for (const t of timeOff){
        // Business-wide blocks apply to everyone; staff-specific only to them.
        const targets = t.staffId ? [
            t.staffId
        ] : staffIds;
        for (const id of targets)blocksByStaff.get(id)?.push({
            startsAt: t.startsAt,
            endsAt: t.endsAt
        });
    }
    return {
        timeZone: args.timeZone,
        stepMinutes: args.stepMinutes,
        minNoticeMs: args.minNoticeMs,
        windowsByStaff,
        blocksByStaff,
        staffById
    };
}
async function getAvailability(args) {
    const service = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].service.findUnique({
        where: {
            id: args.serviceId
        }
    });
    if (!service || !service.isActive) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Servicio no encontrado o no disponible.");
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const staffFilter = args.staffId ? __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].staff.findMany({
        where: {
            id: args.staffId,
            isActive: true
        },
        select: {
            id: true
        }
    }) : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].staff.findMany({
        where: {
            isActive: true
        },
        select: {
            id: true
        }
    });
    const staffList = await staffFilter;
    const staffIds = staffList.map((s)=>s.id);
    if (args.staffId && staffIds.length === 0) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Profesional no encontrado o inactivo.");
    const ctx = await loadDayContext(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"], {
        staffIds,
        dateStr: args.date,
        stepMinutes: settings.slotStepMinutes,
        minNoticeMs: settings.minBookingNoticeMinutes * 60_000,
        timeZone: settings.timezone
    });
    // Merge per-staff slots by start time so the UI can show "10:00 · Ana o Lucía".
    const byTime = new Map();
    for (const [staffId, windows] of ctx.windowsByStaff){
        const blocks = ctx.blocksByStaff.get(staffId) ?? [];
        for (const start of computeStaffStartTimes({
            dateStr: args.date,
            timeZone: ctx.timeZone,
            stepMinutes: ctx.stepMinutes,
            minNoticeMs: ctx.minNoticeMs,
            now: new Date(),
            windows,
            blocks,
            service: {
                durationMinutes: service.durationMinutes,
                bufferMinutes: service.bufferMinutes
            }
        })){
            const entry = byTime.get(start.getTime()) ?? [];
            const s = ctx.staffById.get(staffId);
            if (s) entry.push({
                id: s.id,
                name: s.name
            });
            byTime.set(start.getTime(), entry);
        }
    }
    const slots = [
        ...byTime.entries()
    ].sort((a, b)=>a[0] - b[0]).map(([ts, staff])=>({
            startsAt: new Date(ts).toISOString(),
            staff
        }));
    return {
        date: args.date,
        timezone: settings.timezone,
        serviceId: service.id,
        slots
    };
}
async function findAvailableStaff(db, args) {
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const staffList = await db.staff.findMany({
        where: args.staffId ? {
            id: args.staffId,
            isActive: true
        } : {
            isActive: true
        },
        select: {
            id: true
        },
        orderBy: {
            createdAt: "asc"
        }
    });
    const staffIds = staffList.map((s)=>s.id);
    if (args.staffId && staffIds.length === 0) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Profesional no encontrado o inactivo.");
    const dateStr = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dateStrInZone"])(args.startsAt, settings.timezone);
    const ctx = await loadDayContext(db, {
        staffIds,
        dateStr,
        stepMinutes: settings.slotStepMinutes,
        minNoticeMs: settings.minBookingNoticeMinutes * 60_000,
        timeZone: settings.timezone
    });
    const target = args.startsAt.getTime();
    const available = [];
    for (const [staffId, windows] of ctx.windowsByStaff){
        const blocks = ctx.blocksByStaff.get(staffId) ?? [];
        const times = computeStaffStartTimes({
            dateStr,
            timeZone: ctx.timeZone,
            stepMinutes: ctx.stepMinutes,
            minNoticeMs: ctx.minNoticeMs,
            now: new Date(),
            windows,
            blocks,
            service: {
                durationMinutes: args.service.durationMinutes,
                bufferMinutes: args.service.bufferMinutes
            }
        });
        if (times.some((t)=>t.getTime() === target)) available.push(staffId);
    }
    return available;
}
}),"[project]/src/server/services/booking.service.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Booking service — the transactional core of the platform.
 *
 * Anti-overlap defense in depth:
 *  Layer 1: availability engine (availability.service.ts) only offers free slots.
 *  Layer 2: EVERY mutation re-validates the slot inside a transaction:
 *           - SQLite dev: an in-process mutex serializes booking mutations
 *             and SQLite itself only allows one writer at a time.
 *           - PostgreSQL prod: SERIALIZABLE isolation (+ retry on P2034)
 *             plus the EXCLUDE constraint in prisma/postgresql/constraints.sql.
 *  Layer 3: the database rejects overlapping active bookings per staff
 *           (constraint above) even if an application bug slips through.
 * Conflicts are reported as 409 with a friendly message.
 */ __turbopack_context__.s([
    "MAX_ADVANCE_DAYS",
    ()=>MAX_ADVANCE_DAYS,
    "adminListAppointments",
    ()=>adminListAppointments,
    "cancelBooking",
    ()=>cancelBooking,
    "countActiveOverlaps",
    ()=>countActiveOverlaps,
    "createBooking",
    ()=>createBooking,
    "getAdminBookingDetail",
    ()=>getAdminBookingDetail,
    "getBookingForActor",
    ()=>getBookingForActor,
    "listClientBookings",
    ()=>listClientBookings,
    "loadBooking",
    ()=>loadBooking,
    "rescheduleBooking",
    ()=>rescheduleBooking,
    "serializeBookingAdmin",
    ()=>serializeBookingAdmin,
    "serializeBookingClient",
    ()=>serializeBookingClient,
    "updateBookingByAdmin",
    ()=>updateBookingByAdmin,
    "withBookingLock",
    ()=>withBookingLock
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$refs$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/refs.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/constants.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/time.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/http/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/auth/session.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$availability$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/availability.service.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/settings.service.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/notification.service.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
const MAX_ADVANCE_DAYS = 90;
/* ------------------------------------------------------------------ */ /* Concurrency helpers                                                 */ /* ------------------------------------------------------------------ */ /** Serializes booking mutations inside this process (dev / single instance). */ let lockChain = Promise.resolve();
function withBookingLock(fn) {
    const run = lockChain.then(fn, fn);
    lockChain = run.then(()=>undefined, ()=>undefined);
    return run;
}
function txOptions() {
    // Serializable is only supported on PostgreSQL; SQLite is inherently
    // single-writer and we hold the in-process mutex above.
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].isSqlite ? {} : {
        isolationLevel: "Serializable"
    };
}
async function uniqueReference() {
    for(let i = 0; i < 8; i++){
        const reference = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$refs$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["generateReference"])("VIT");
        const exists = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findUnique({
            where: {
                reference
            },
            select: {
                id: true
            }
        });
        if (!exists) return reference;
    }
    throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ApiError"](500, "REFERENCE_COLLISION", "No se pudo generar un código de reserva.");
}
/* ------------------------------------------------------------------ */ /* Time window validation                                              */ /* ------------------------------------------------------------------ */ function assertBookableWindow(startsAt, minNoticeMinutes) {
    const now = Date.now();
    if (startsAt.getTime() < now + minNoticeMinutes * 60_000) {
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ApiError"](400, "OUT_OF_WINDOW", minNoticeMinutes > 0 ? `Las reservas requieren al menos ${minNoticeMinutes} minutos de antelación.` : "La hora elegida ya ha pasado.");
    }
    if (startsAt.getTime() > now + MAX_ADVANCE_DAYS * 24 * 3600_000) {
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ApiError"](400, "OUT_OF_WINDOW", `Solo se puede reservar con ${MAX_ADVANCE_DAYS} días de antelación como máximo.`);
    }
}
async function createBooking(client, input) {
    const service = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].service.findUnique({
        where: {
            id: input.serviceId
        }
    });
    if (!service || !service.isActive) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Servicio no encontrado o no disponible.");
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const startsAt = input.startsAt;
    assertBookableWindow(startsAt, settings.minBookingNoticeMinutes);
    const policy = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].paymentsMode === "disabled" ? "NONE" : service.paymentPolicy;
    const blockedEnd = new Date(startsAt.getTime() + (service.durationMinutes + service.bufferMinutes) * 60_000);
    const { booking, paymentId } = await withBookingLock(()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
            // Layer 2: exact re-validation inside the transaction.
            const staffIds = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$availability$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findAvailableStaff"])(tx, {
                service: {
                    id: service.id,
                    durationMinutes: service.durationMinutes,
                    bufferMinutes: service.bufferMinutes,
                    isActive: true
                },
                startsAt,
                staffId: input.staffId
            });
            if (staffIds.length === 0) {
                throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("SLOT_UNAVAILABLE", "Ese horario acaba de ocuparse o ya no está disponible. Elige otro hueco, por favor.");
            }
            const staffId = input.staffId ?? staffIds[0];
            const selfOverlap = await tx.booking.findFirst({
                where: {
                    clientId: client.id,
                    status: {
                        in: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"]
                    },
                    startsAt: {
                        lt: blockedEnd
                    },
                    endsAt: {
                        gt: startsAt
                    }
                },
                select: {
                    reference: true
                }
            });
            if (selfOverlap) {
                throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("CLIENT_OVERLAP", "Ya tienes otra cita en ese horario. Cancela o reprograma la otra cita primero.");
            }
            const booking = await tx.booking.create({
                data: {
                    reference: await uniqueReference(),
                    clientId: client.id,
                    staffId,
                    serviceId: service.id,
                    startsAt,
                    endsAt: blockedEnd,
                    durationMinutes: service.durationMinutes,
                    bufferMinutes: service.bufferMinutes,
                    priceCents: service.priceCents,
                    depositCents: service.depositCents,
                    paymentPolicy: policy,
                    status: policy === "NONE" && settings.autoConfirmBookings ? "CONFIRMED" : "PENDING",
                    paymentStatus: policy === "NONE" ? "UNPAID" : "PENDING",
                    notes: input.notes?.trim() || null
                }
            });
            let paymentId = null;
            if (policy !== "NONE") {
                const payment = await tx.payment.create({
                    data: {
                        bookingId: booking.id,
                        type: policy,
                        amountCents: policy === "FULL" ? service.priceCents : service.depositCents,
                        provider: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].paymentsMode === "stripe" ? "STRIPE" : "TEST",
                        idempotencyKey: `init:${booking.id}`
                    }
                });
                paymentId = payment.id;
            }
            return {
                booking,
                paymentId
            };
        }, txOptions()));
    const full = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findUniqueOrThrow({
        where: {
            id: booking.id
        },
        include: {
            client: true,
            staff: true,
            service: true,
            payments: true
        }
    });
    // Notifications are best-effort and never fail the request.
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBookingEvent"])(full.status === "CONFIRMED" ? "BOOKING_CONFIRMED" : "BOOKING_CREATED", full);
    } catch (e) {
        console.error("[booking] notification failed:", e);
    }
    return {
        booking: full,
        paymentId
    };
}
/* ------------------------------------------------------------------ */ /* Cancel / reschedule                                                 */ /* ------------------------------------------------------------------ */ async function loadBooking(id) {
    const booking = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findUnique({
        where: {
            id
        },
        include: {
            client: true,
            staff: true,
            service: true,
            payments: true
        }
    });
    if (!booking) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Reserva no encontrada.");
    return booking;
}
function assertActiveStatus(booking) {
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"].includes(booking.status)) {
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("INVALID_STATUS", `La reserva está ${booking.status === "CANCELLED" ? "cancelada" : booking.status} y no se puede modificar.`);
    }
}
function assertCancellationNotice(booking, cancellationNoticeMinutes) {
    const leadMs = booking.startsAt.getTime() - Date.now();
    if (leadMs < cancellationNoticeMinutes * 60_000) {
        const hours = Math.round(cancellationNoticeMinutes / 60);
        throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("CANCELLATION_NOT_ALLOWED", `Las cancelaciones y cambios requieren ${hours}h de antelación. Contacta con el negocio para cambios urgentes.`);
    }
}
async function cancelBooking(actor, bookingId, input) {
    const booking = await loadBooking(bookingId);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertOwnership"])(booking.clientId, actor);
    assertActiveStatus(booking);
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const isAdmin = actor.role === "ADMIN";
    if (!isAdmin) assertCancellationNotice(booking, settings.cancellationNoticeMinutes);
    const reason = input.reason?.trim() || (isAdmin ? "Cancelada por el negocio" : "Cancelada por el cliente");
    const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
        const row = await tx.booking.update({
            where: {
                id: booking.id
            },
            data: {
                status: "CANCELLED",
                cancelledAt: new Date(),
                cancelReason: reason
            }
        });
        // Abandoned deposits: mark pending checkouts as failed. Paid deposits are
        // kept (refund is an explicit admin action).
        await tx.payment.updateMany({
            where: {
                bookingId: booking.id,
                status: "PENDING"
            },
            data: {
                status: "FAILED"
            }
        });
        return row;
    });
    const full = await loadBooking(updated.id);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBookingEvent"])("BOOKING_CANCELLED", full);
    } catch (e) {
        console.error("[booking] notification failed:", e);
    }
    return full;
}
async function rescheduleBooking(actor, bookingId, input) {
    const old = await loadBooking(bookingId);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertOwnership"])(old.clientId, actor);
    assertActiveStatus(old);
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    if (actor.role !== "ADMIN") assertCancellationNotice(old, settings.cancellationNoticeMinutes);
    const service = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].service.findUnique({
        where: {
            id: old.serviceId
        }
    });
    if (!service || !service.isActive) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("SERVICE_INACTIVE", "El servicio ya no está disponible, elige otro al reservar de nuevo.");
    if (service.durationMinutes !== old.durationMinutes || service.bufferMinutes !== old.bufferMinutes) {
        // The service timing changed since the original booking: re-validate with
        // the CURRENT duration so the agenda stays consistent.
        old.durationMinutes = service.durationMinutes;
        old.bufferMinutes = service.bufferMinutes;
    }
    const startsAt = input.startsAt;
    assertBookableWindow(startsAt, settings.minBookingNoticeMinutes);
    const blockedEnd = new Date(startsAt.getTime() + (old.durationMinutes + old.bufferMinutes) * 60_000);
    const created = await withBookingLock(()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
            const staffIds = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$availability$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findAvailableStaff"])(tx, {
                service: {
                    id: service.id,
                    durationMinutes: old.durationMinutes,
                    bufferMinutes: old.bufferMinutes,
                    isActive: true
                },
                startsAt,
                staffId: input.staffId
            });
            if (staffIds.length === 0) {
                throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("SLOT_UNAVAILABLE", "Ese horario acaba de ocuparse o ya no está disponible. Elige otro hueco, por favor.");
            }
            const staffId = input.staffId ?? staffIds[0];
            const selfOverlap = await tx.booking.findFirst({
                where: {
                    clientId: old.clientId,
                    status: {
                        in: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"]
                    },
                    id: {
                        not: old.id
                    },
                    startsAt: {
                        lt: blockedEnd
                    },
                    endsAt: {
                        gt: startsAt
                    }
                }
            });
            if (selfOverlap) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("CLIENT_OVERLAP", "Ya tienes otra cita en ese horario.");
            const fresh = await tx.booking.create({
                data: {
                    reference: await uniqueReference(),
                    clientId: old.clientId,
                    staffId,
                    serviceId: old.serviceId,
                    startsAt,
                    endsAt: blockedEnd,
                    durationMinutes: old.durationMinutes,
                    bufferMinutes: old.bufferMinutes,
                    priceCents: old.priceCents,
                    depositCents: old.depositCents,
                    paymentPolicy: old.paymentPolicy,
                    status: old.status,
                    paymentStatus: old.paymentStatus,
                    notes: old.notes,
                    rescheduledFromId: old.id
                }
            });
            await tx.booking.update({
                where: {
                    id: old.id
                },
                data: {
                    status: "CANCELLED",
                    cancelledAt: new Date(),
                    cancelReason: actor.role === "ADMIN" ? "Reprogramada por la administración" : "Reprogramada por el cliente"
                }
            });
            // Payments (including paid deposits) follow the client to the new slot.
            await tx.payment.updateMany({
                where: {
                    bookingId: old.id
                },
                data: {
                    bookingId: fresh.id
                }
            });
            return fresh;
        }, txOptions()));
    const full = await loadBooking(created.id);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBookingEvent"])("BOOKING_RESCHEDULED", full);
    } catch (e) {
        console.error("[booking] notification failed:", e);
    }
    return full;
}
async function getBookingForActor(actor, id) {
    const booking = await loadBooking(id);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$auth$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertOwnership"])(booking.clientId, actor);
    return booking;
}
async function listClientBookings(clientId, scope) {
    const now = new Date();
    const where = scope === "upcoming" ? {
        clientId,
        status: {
            in: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"]
        },
        startsAt: {
            gte: now
        }
    } : scope === "completed" ? {
        clientId,
        status: "COMPLETED"
    } : {
        clientId,
        status: "CANCELLED"
    };
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findMany({
        where,
        include: {
            client: true,
            staff: true,
            service: true,
            payments: true
        },
        orderBy: scope === "upcoming" ? {
            startsAt: "asc"
        } : {
            startsAt: "desc"
        },
        take: 100
    });
}
async function updateBookingByAdmin(id, patch) {
    const booking = await loadBooking(id);
    if (patch.status && patch.status !== booking.status) {
        const allowed = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["BOOKING_TRANSITIONS"][booking.status] ?? [];
        if (!allowed.includes(patch.status)) {
            throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["conflict"])("INVALID_TRANSITION", `No se puede pasar una reserva de ${booking.status} a ${patch.status}.`, {
                from: booking.status,
                to: patch.status,
                allowed
            });
        }
    }
    await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
        if (patch.status) {
            await tx.booking.update({
                where: {
                    id: booking.id
                },
                data: {
                    status: patch.status,
                    cancelledAt: patch.status === "CANCELLED" ? new Date() : booking.cancelledAt,
                    cancelReason: patch.status === "CANCELLED" ? booking.cancelReason ?? "Cancelada por el negocio" : booking.cancelReason
                }
            });
            if (patch.status === "CANCELLED") {
                await tx.payment.updateMany({
                    where: {
                        bookingId: booking.id,
                        status: "PENDING"
                    },
                    data: {
                        status: "FAILED"
                    }
                });
            }
        }
        if (patch.internalNotes !== undefined) {
            await tx.booking.update({
                where: {
                    id: booking.id
                },
                data: {
                    internalNotes: patch.internalNotes
                }
            });
        }
    });
    const full = await loadBooking(booking.id);
    if (patch.status === "CONFIRMED") {
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBookingEvent"])("BOOKING_CONFIRMED", full);
        } catch (e) {
            console.error("[booking] notification failed:", e);
        }
    }
    if (patch.status === "CANCELLED") {
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$notification$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBookingEvent"])("BOOKING_CANCELLED", full);
        } catch (e) {
            console.error("[booking] notification failed:", e);
        }
    }
    return full;
}
async function adminListAppointments(filters) {
    const where = {
        AND: [
            filters.from || filters.to ? {
                startsAt: {
                    ...filters.from ? {
                        gte: filters.from
                    } : {},
                    ...filters.to ? {
                        lt: filters.to
                    } : {}
                }
            } : {},
            filters.statuses?.length ? {
                status: {
                    in: filters.statuses
                }
            } : {},
            filters.staffId ? {
                staffId: filters.staffId
            } : {},
            filters.serviceId ? {
                serviceId: filters.serviceId
            } : {},
            filters.clientId ? {
                clientId: filters.clientId
            } : {},
            filters.q ? {
                OR: [
                    {
                        reference: {
                            contains: filters.q
                        }
                    },
                    {
                        client: {
                            name: {
                                contains: filters.q
                            }
                        }
                    },
                    {
                        client: {
                            email: {
                                contains: filters.q.toLowerCase()
                            }
                        }
                    }
                ]
            } : {}
        ]
    };
    const [total, items] = await Promise.all([
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.count({
            where
        }),
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findMany({
            where,
            include: {
                client: true,
                staff: true,
                service: true,
                payments: true
            },
            orderBy: {
                startsAt: "asc"
            },
            skip: (filters.page - 1) * filters.pageSize,
            take: filters.pageSize
        })
    ]);
    return {
        items,
        total,
        page: filters.page,
        pageSize: filters.pageSize
    };
}
async function getAdminBookingDetail(id) {
    const booking = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findUnique({
        where: {
            id
        },
        include: {
            client: true,
            staff: true,
            service: true,
            payments: {
                orderBy: {
                    createdAt: "asc"
                }
            },
            notifications: {
                orderBy: {
                    createdAt: "desc"
                },
                take: 20
            },
            rescheduledFrom: {
                select: {
                    reference: true,
                    startsAt: true,
                    status: true
                }
            },
            rescheduledTo: {
                select: {
                    reference: true,
                    startsAt: true,
                    status: true
                }
            }
        }
    });
    if (!booking) throw (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$http$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notFound"])("Reserva no encontrada.");
    return booking;
}
/* ------------------------------------------------------------------ */ /* Serializers                                                         */ /* ------------------------------------------------------------------ */ function serializePayments(payments) {
    return payments.map((p)=>({
            id: p.id,
            type: p.type,
            amountCents: p.amountCents,
            provider: p.provider,
            status: p.status,
            paidAt: p.paidAt?.toISOString() ?? null,
            refundedAt: p.refundedAt?.toISOString() ?? null,
            createdAt: p.createdAt.toISOString()
        }));
}
function serializeBookingClient(b) {
    return {
        id: b.id,
        reference: b.reference,
        status: b.status,
        paymentStatus: b.paymentStatus,
        startsAt: b.startsAt.toISOString(),
        endsAt: b.endsAt.toISOString(),
        durationMinutes: b.durationMinutes,
        priceCents: b.priceCents,
        depositCents: b.depositCents,
        paymentPolicy: b.paymentPolicy,
        notes: b.notes,
        cancelReason: b.cancelReason,
        cancelledAt: b.cancelledAt?.toISOString() ?? null,
        createdAt: b.createdAt.toISOString(),
        service: {
            id: b.service.id,
            name: b.service.name,
            color: b.service.color,
            durationMinutes: b.service.durationMinutes
        },
        staff: {
            id: b.staff.id,
            name: b.staff.name,
            color: b.staff.color
        },
        payments: serializePayments(b.payments)
    };
}
function serializeBookingAdmin(b) {
    return {
        ...serializeBookingClient(b),
        internalNotes: b.internalNotes,
        client: {
            id: b.client.id,
            name: b.client.name,
            email: b.client.email,
            phone: b.client.phone
        },
        staff: {
            id: b.staff.id,
            name: b.staff.name,
            color: b.staff.color
        }
    };
}
;
async function countActiveOverlaps(db, staffId) {
    const rows = await db.booking.findMany({
        where: {
            staffId,
            status: {
                in: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$constants$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ACTIVE_BOOKING_STATUSES"]
            }
        },
        select: {
            startsAt: true,
            endsAt: true
        },
        orderBy: {
            startsAt: "asc"
        }
    });
    let overlaps = 0;
    for(let i = 1; i < rows.length; i++){
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["intervalsOverlap"])(rows[i - 1].startsAt, rows[i - 1].endsAt, rows[i].startsAt, rows[i].endsAt)) overlaps++;
    }
    return overlaps;
}
}),"[project]/src/server/services/notification.service.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Notification service.
 *
 * Modes (NOTIFICATIONS_MODE):
 *  - test  (default): nothing leaves the machine. Messages are rendered,
 *          stored in the Notification log and marked as SENT by the TEST
 *          provider, so the whole flow is demoable without emailing anyone.
 *  - email: sends through the Resend HTTP API (RESEND_API_KEY). Failures are
 *          logged on the row (attempts, error) and retried by runJobs().
 *
 * Every send is deduplicated via a unique dedupeKey, so repeated webhooks,
 * double confirmations or re-runs of the reminder worker never spam clients.
 */ __turbopack_context__.s([
    "attemptSend",
    ()=>attemptSend,
    "notifyBookingEvent",
    ()=>notifyBookingEvent,
    "notifyPaymentEvent",
    ()=>notifyPaymentEvent,
    "runJobs",
    ()=>runJobs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$money$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/money.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/time.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/services/settings.service.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const MAX_ATTEMPTS = 3;
/* ------------------------------------------------------------------ */ /* Email rendering                                                     */ /* ------------------------------------------------------------------ */ function emailShell(title, inner, businessName) {
    return `<!doctype html><html lang="es"><body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden">
<tr><td style="background:#0d9488;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:bold">${businessName}</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:20px;color:#0f172a">${title}</h1>
${inner}
</td></tr>
<tr><td style="padding:18px 28px;background:#f8fafc;color:#64748b;font-size:12px">
Este mensaje se ha enviado automáticamente por el sistema de reservas.<br>
Gestiona tus citas desde tu panel: ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].appUrl}/dashboard
</td></tr>
</table></td></tr></table></body></html>`;
}
function bookingDetailsHtml(b, tz) {
    const rows = [
        [
            "Servicio",
            b.service.name
        ],
        [
            "Profesional",
            b.staff.name
        ],
        [
            "Fecha",
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fmtDateLong"])(b.startsAt, tz)
        ],
        [
            "Hora",
            `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$time$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fmtTime"])(b.startsAt, tz)} (${b.durationMinutes} min)`
        ],
        [
            "Importe",
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$money$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatCents"])(b.priceCents)
        ]
    ];
    if (b.depositCents) rows.push([
        "Señal",
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$money$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatCents"])(b.depositCents)
    ]);
    rows.push([
        "Código de reserva",
        b.reference
    ]);
    const tr = rows.map(([k, v])=>`<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-size:14px;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font-size:14px;font-weight:bold">${v}</td></tr>`).join("");
    return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px">${tr}</table>`;
}
function renderTemplate(type, ctx) {
    const { businessName, tz, clientName, booking: b } = ctx;
    const manage = `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].appUrl}/booking/${b.reference}`;
    const button = (label, url)=>`<a href="${url}" style="display:inline-block;background:#0d9488;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:bold;font-size:14px">${label}</a>`;
    const details = bookingDetailsHtml(b, tz);
    switch(type){
        case "BOOKING_CREATED":
            return {
                subject: `Reserva recibida · ${b.service.name} (${b.reference})`,
                body: emailShell(`Hola ${clientName}, hemos recibido tu reserva`, `<p style="font-size:14px;line-height:1.6">Tu reserva queda <strong>pendiente de pago</strong>. Completa la señal para confirmar tu cita.</p>${details}<p>${button("Completar el pago", `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].appUrl}/booking/${b.reference}`)}</p>`, businessName)
            };
        case "BOOKING_CONFIRMED":
            return {
                subject: `Reserva confirmada · ${b.service.name} con ${b.staff.name}`,
                body: emailShell(`Hola ${clientName}, tu reserva está confirmada`, `<p style="font-size:14px;line-height:1.6">Te esperamos. Si necesitas cambiar la cita puedes hacerlo desde tu panel.</p>${details}<p>${button("Ver mi reserva", manage)}</p>`, businessName)
            };
        case "BOOKING_CANCELLED":
            return {
                subject: `Reserva cancelada · ${b.service.name} (${b.reference})`,
                body: emailShell(`Hola ${clientName}, tu reserva ha sido cancelada`, `<p style="font-size:14px;line-height:1.6">Motivo: <strong>${b.cancelReason ?? "—"}</strong>.</p>${details}`, businessName)
            };
        case "BOOKING_RESCHEDULED":
            return {
                subject: `Cita reprogramada · ${b.service.name} (${b.reference})`,
                body: emailShell(`Hola ${clientName}, tu cita se ha reprogramado`, `<p style="font-size:14px;line-height:1.6">Estos son los detalles de tu nueva cita. El código anterior queda cancelado.</p>${details}<p>${button("Ver mi reserva", manage)}</p>`, businessName)
            };
        case "BOOKING_REMINDER":
            return {
                subject: `Recordatorio: tu cita de ${b.service.name} es pronto`,
                body: emailShell(`Hola ${clientName}, un recordatorio de tu cita`, `<p style="font-size:14px;line-height:1.6">Tu cita está próxima. Si no puedes asistir, cancela con antelación desde tu panel.</p>${details}<p>${button("Gestionar mi cita", manage)}</p>`, businessName)
            };
        default:
            return {
                subject: `Aviso · ${businessName}`,
                body: emailShell("Aviso", "<p>Sin contenido.</p>", businessName)
            };
    }
}
function renderPaymentTemplate(type, ctx) {
    const { businessName, clientName, amountCents, kind } = ctx;
    const amount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$money$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatCents"])(amountCents);
    if (type === "PAYMENT_RECEIVED") {
        return {
            subject: `Pago recibido: ${amount} · ${businessName}`,
            body: emailShell(`Hola ${clientName}, hemos recibido tu pago`, `<p style="font-size:14px;line-height:1.6">Hemos registrado correctamente el pago de <strong>${amount}</strong> (${kind}). Tu reserva queda actualizada.</p>`, businessName)
        };
    }
    return {
        subject: `Reembolso emitido: ${amount} · ${businessName}`,
        body: emailShell(`Hola ${clientName}, te hemos reembolsado ${amount}`, `<p style="font-size:14px;line-height:1.6">El importe de <strong>${amount}</strong> (${kind}) ha sido reembolsado. Puede tardar unos días en aparecer en tu cuenta.</p>`, businessName)
    };
}
/* ------------------------------------------------------------------ */ /* Core                                                                */ /* ------------------------------------------------------------------ */ async function createNotification(input) {
    if (input.dedupeKey) {
        const existing = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.findUnique({
            where: {
                dedupeKey: input.dedupeKey
            },
            select: {
                id: true
            }
        });
        if (existing) return false;
    }
    const row = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.create({
        data: {
            type: input.type,
            bookingId: input.bookingId ?? null,
            toEmail: input.toEmail,
            toName: input.toName ?? null,
            subject: input.subject,
            body: input.body,
            dedupeKey: input.dedupeKey,
            provider: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].notificationsMode === "email" ? "RESEND" : "TEST"
        }
    });
    await attemptSend(row);
    return true;
}
async function attemptSend(row) {
    if (row.status === "SENT") return row;
    const attempts = row.attempts + 1;
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].notificationsMode !== "email") {
        // TEST provider: simulate a successful delivery instantly.
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.update({
            where: {
                id: row.id
            },
            data: {
                status: "SENT",
                sentAt: new Date(),
                attempts,
                provider: "TEST",
                error: null
            }
        });
    }
    try {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].resendApiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].notificationsFrom,
                to: [
                    row.toEmail
                ],
                subject: row.subject,
                html: row.body
            })
        });
        if (!res.ok) throw new Error(`Resend API ${res.status}: ${(await res.text()).slice(0, 200)}`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.update({
            where: {
                id: row.id
            },
            data: {
                status: "SENT",
                sentAt: new Date(),
                attempts
            }
        });
    } catch (e) {
        const error = e instanceof Error ? e.message : "unknown error";
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.update({
            where: {
                id: row.id
            },
            data: {
                status: "FAILED",
                attempts,
                error: error.slice(0, 500)
            }
        });
    }
}
const DEDUPE_KEYS = {
    BOOKING_CREATED: (b)=>`created:${b.id}`,
    BOOKING_CONFIRMED: (b)=>`confirmed:${b.id}`,
    BOOKING_CANCELLED: (b)=>`cancelled:${b.id}`,
    BOOKING_RESCHEDULED: (b)=>`rescheduled:${b.id}`,
    BOOKING_REMINDER: (b)=>`reminder:${b.id}:${b.startsAt.toISOString()}`
};
async function notifyBookingEvent(type, booking) {
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const { subject, body } = renderTemplate(type, {
        businessName: settings.name,
        tz: settings.timezone,
        clientName: booking.client.name,
        booking
    });
    return createNotification({
        type,
        bookingId: booking.id,
        toEmail: booking.client.email,
        toName: booking.client.name,
        subject,
        body,
        dedupeKey: DEDUPE_KEYS[type]?.(booking)
    });
}
async function notifyPaymentEvent(type, payment) {
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const { subject, body } = renderPaymentTemplate(type, {
        businessName: settings.name,
        tz: settings.timezone,
        clientName: payment.booking.client.name,
        booking: payment.booking,
        amountCents: payment.amountCents,
        kind: payment.type === "FULL" ? "pago completo" : "señal"
    });
    return createNotification({
        type,
        bookingId: payment.booking.id,
        toEmail: payment.booking.client.email,
        toName: payment.booking.client.name,
        subject,
        body,
        dedupeKey: `${type === "PAYMENT_RECEIVED" ? "payment" : "refund"}:${payment.id}`
    });
}
async function runJobs() {
    const settings = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$services$2f$settings$2e$service$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getSettings"])();
    const now = new Date();
    const windowEnd = new Date(now.getTime() + settings.reminderHoursBefore * 3600_000);
    // 1. Reminder window: upcoming active bookings inside the window.
    const upcoming = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].booking.findMany({
        where: {
            status: {
                in: [
                    "PENDING",
                    "CONFIRMED"
                ]
            },
            startsAt: {
                gte: now,
                lte: windowEnd
            }
        },
        include: {
            client: true,
            staff: true,
            service: true,
            payments: true
        },
        orderBy: {
            startsAt: "asc"
        },
        take: 200
    });
    let remindersQueued = 0;
    for (const b of upcoming){
        const created = await notifyBookingEvent("BOOKING_REMINDER", b);
        if (created) remindersQueued += 1;
    }
    // 2. Retry failed / queued notifications (email mode).
    let retried = 0;
    let sent = 0;
    let failed = 0;
    if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["env"].notificationsMode === "email") {
        const pending = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].notification.findMany({
            where: {
                status: {
                    in: [
                        "QUEUED",
                        "FAILED"
                    ]
                },
                attempts: {
                    lt: MAX_ATTEMPTS
                }
            },
            orderBy: {
                createdAt: "asc"
            },
            take: 100
        });
        for (const n of pending){
            retried += 1;
            const result = await attemptSend(n);
            if (result.status === "SENT") sent += 1;
            else failed += 1;
        }
    }
    return {
        remindersQueued,
        retried,
        sent,
        failed
    };
}
}),"[project]/src/server/services/settings.service.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getSettings",
    ()=>getSettings,
    "invalidateSettingsCache",
    ()=>invalidateSettingsCache,
    "updateSettings",
    ()=>updateSettings
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/db.ts [app-rsc] (ecmascript)");
;
/**
 * Business settings singleton with a tiny in-process TTL cache to avoid
 * hammering the DB on every request (values rarely change).
 */ let cache = null;
const TTL_MS = 5_000;
async function getSettings(force = false) {
    if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.value;
    let settings = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].businessSettings.findUnique({
        where: {
            id: "main"
        }
    });
    if (!settings) {
        settings = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].businessSettings.create({
            data: {
                id: "main"
            }
        });
    }
    cache = {
        value: settings,
        at: Date.now()
    };
    return settings;
}
async function updateSettings(patch) {
    const settings = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$db$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["prisma"].businessSettings.upsert({
        where: {
            id: "main"
        },
        update: patch,
        create: {
            id: "main",
            ...patch
        }
    });
    cache = {
        value: settings,
        at: Date.now()
    };
    return settings;
}
function invalidateSettingsCache() {
    cache = null;
}
})]})(),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:buffer [external] (node:buffer, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:util [external] (node:util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:util", () => require("node:util"));

module.exports = mod;
}),"[project]/src/app/book/page.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/book/page.tsx [app-rsc] (ecmascript)"));
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0qbwcc9hp9w94._.js.map