# T40.4 Informe de código muerto (src/)

Generado por `tools/t40/dead_code.py`. 134 archivos analizados.

## Módulos que nadie importa (38)

Pueden ser entradas de Vite/TanStack (componentes de la vista previa de Lovable) o restos. No se borran sin revisar uno a uno.

- `src/components/ui/accordion.tsx`
- `src/components/ui/alert-dialog.tsx`
- `src/components/ui/alert.tsx`
- `src/components/ui/aspect-ratio.tsx`
- `src/components/ui/avatar.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/breadcrumb.tsx`
- `src/components/ui/calendar.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/carousel.tsx`
- `src/components/ui/chart.tsx`
- `src/components/ui/checkbox.tsx`
- `src/components/ui/collapsible.tsx`
- `src/components/ui/command.tsx`
- `src/components/ui/context-menu.tsx`
- `src/components/ui/drawer.tsx`
- `src/components/ui/dropdown-menu.tsx`
- `src/components/ui/form.tsx`
- `src/components/ui/hover-card.tsx`
- `src/components/ui/input-otp.tsx`
- `src/components/ui/menubar.tsx`
- `src/components/ui/navigation-menu.tsx`
- `src/components/ui/pagination.tsx`
- `src/components/ui/popover.tsx`
- `src/components/ui/progress.tsx`
- `src/components/ui/radio-group.tsx`
- `src/components/ui/resizable.tsx`
- `src/components/ui/scroll-area.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/sidebar.tsx`
- `src/components/ui/slider.tsx`
- `src/components/ui/sonner.tsx`
- `src/components/ui/switch.tsx`
- `src/components/ui/table.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/textarea.tsx`
- `src/components/ui/toggle-group.tsx`
- `src/lib/ranking.ts`

## Exportaciones que no usa nadie (8)

Ni otro módulo las importa ni el propio archivo las usa: candidatas claras a borrar.

- `src/lib/ranking.ts`: `selectTopThree`
- `src/lib/ranking.ts`: `explainScore`
- `src/seo/t13.ts`: `ownReviewLd`
- `src/seo/t19b.ts`: `PATHS19`
- `src/seo/t31.ts`: `gal31`
- `src/seo/t38.ts`: `PATHS38`
- `src/services/hotelService.ts`: `hotelDataSource`
- `src/types/domain.ts`: `HOTEL_CATEGORIES`

## Exportaciones que solo usa su propio archivo (91)

Se pueden dejar de exportar; no es código muerto.

- `src/components/ui/badge.tsx`: `BadgeProps`
- `src/components/ui/chart.tsx`: `ChartConfig`
- `src/lib/error-capture.ts`: `describeError`
- `src/lib/log.ts`: `LogLevel`
- `src/lib/ranking.ts`: `HotelSignals`
- `src/lib/ranking.ts`: `ScoringCandidate`
- `src/lib/ranking.ts`: `CategoryWeights`
- `src/lib/ranking.ts`: `ScoringConfig`
- `src/lib/ranking.ts`: `DEFAULT_SCORING_CONFIG`
- `src/lib/ranking.ts`: `ratingScore`
- `src/lib/ranking.ts`: `priceScore`
- `src/lib/ranking.ts`: `locationScore`
- `src/lib/ranking.ts`: `reviewVolumeScore`
- `src/lib/ranking.ts`: `qualityScore`
- `src/lib/ranking.ts`: `ScoreBreakdown`
- `src/lib/ranking.ts`: `scoreCandidate`
- `src/lib/ranking.ts`: `selectCategoryWinner`
- `src/seo/bk.ts`: `BL`
- `src/seo/bk.ts`: `cjLink`
- `src/seo/bk.ts`: `bkUrl`
- `src/seo/bk.ts`: `BKX`
- `src/seo/filter-i18n.ts`: `L5`
- `src/seo/filters.ts`: `FilterKind`
- `src/seo/filters.ts`: `IconKind`
- `src/seo/filterx.ts`: `FX_CSS`
- `src/seo/growth.ts`: `CityStat`
- `src/seo/guides.ts`: `Post`
- `src/seo/guides.ts`: `ALLPOSTS`
- `src/seo/hotel5.ts`: `KPA`
- `src/seo/hotel5.ts`: `kpaOf`
- `src/seo/i18n-extra.ts`: `Extra`
- `src/seo/info-i18n.ts`: `InfoT`
- `src/seo/more.ts`: `More`
- `src/seo/plus.ts`: `Plus`
- `src/seo/plus.ts`: `Trust`
- `src/seo/site.ts`: `imgKey`
- `src/seo/site.ts`: `cityChecked`
- `src/seo/site.ts`: `GSC_TOKEN`
- `src/seo/site.ts`: `JS17`
- `src/seo/site.ts`: `js17File`
- `src/seo/site.ts`: `altSearch`
- `src/seo/site.ts`: `FOUNDER`
- `src/seo/site.ts`: `founderLd`
- `src/seo/t11.ts`: `upcoming`
- `src/seo/t13.ts`: `ORG_ID`
- `src/seo/t13.ts`: `SITE_ID`
- `src/seo/t13.ts`: `ORG`
- `src/seo/t13.ts`: `cityOfUrl`
- `src/seo/t13.ts`: `hhmm`
- `src/seo/t13.ts`: `norm`
- `src/seo/t13.ts`: `visibleText`
- `src/seo/t13.ts`: `FOUNDER_ID`
- `src/seo/t14.ts`: `monthYear`
- `src/seo/t14.ts`: `dayL`
- `src/seo/t14.ts`: `ANSWERS_LANGS`
- `src/seo/t14.ts`: `REPORT14_LANGS`
- `src/seo/t15b.ts`: `LANGS15`
- `src/seo/t16.ts`: `HEX16`
- `src/seo/t16.ts`: `TOK16`
- `src/seo/t19b.ts`: `L7`
- `src/seo/t19b.ts`: `w`
- `src/seo/t19b.ts`: `CUR10`
- `src/seo/t22.ts`: `heroRank22`
- `src/seo/t23b.ts`: `bestLoc23`
- `src/seo/t27.ts`: `s27`
- `src/seo/t34.ts`: `citySummary34`
- `src/seo/t34p.ts`: `SNAPSHOTS34`
- `src/seo/t35.ts`: `rows35`
- `src/seo/t35.ts`: `dataQualityJson35`
- `src/seo/t35.ts`: `dataQualityPage35`
- `src/seo/t35.ts`: `countryReport35`
- `src/seo/t35.ts`: `pricesPage35`
- `src/seo/t35.ts`: `whyPage35`
- `src/seo/t35.ts`: `knownIssuesPage35`
- `src/seo/t35.ts`: `licensesPage35`
- `src/seo/t35.ts`: `trustPage35`
- `src/seo/t35.ts`: `cheapEurope36`
- `src/seo/t35.ts`: `bestRated36`
- `src/seo/t35.ts`: `affordableFive36`
- `src/seo/t35.ts`: `dataGuidesIndex36`
- `src/seo/t36.ts`: `R36`
- `src/seo/t36.ts`: `rows36`
- `src/seo/t36.ts`: `GUIDES36`
- `src/seo/t37.ts`: `CSS37`
- `src/seo/t39.ts`: `CHECKS39`
- `src/seo/v6.ts`: `BRAND_V`
- `src/seo/v6.ts`: `MARK`
- `src/seo/v6.ts`: `WORD`
- `src/services/hotelService.ts`: `getCityBySlugSync`
- `src/services/hotelService.ts`: `CitySuggestion`
- `src/services/hotelService.ts`: `localHotelDataSource`
