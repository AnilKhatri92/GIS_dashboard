<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GIS Dashboard</title>
    <link rel="stylesheet" href="<c:url value='/dashboard.css'/>">
    <script defer src="<c:url value='/dashboard.js'/>"></script>
    <meta name="district-import-url" content="<c:url value='/district-import'/>">
</head>
<body class="gis">
    <a class="skip" href="#overview" data-text="skip">Skip to content</a>
    <aside class="sidebar" id="sidebar">
        <a class="brand" href="#overview"><span aria-hidden="true">◈</span> GIS Workspace</a>
        <nav aria-label="Dashboard sections" data-label="navigation">
            <a href="#overview" aria-current="location"><span aria-hidden="true">◫</span><span data-text="overview">Overview</span></a>
            <a href="#analytics"><span aria-hidden="true">◎</span><span data-text="analytics">Analytics</span></a>
            <a href="#records"><span aria-hidden="true">▤</span><span data-text="records">Records</span></a>
        </nav>
    </aside>
    <div class="workspace">
        <header class="topbar">
            <div class="toolbar">
                <button id="menu" type="button" aria-controls="sidebar" aria-expanded="true" data-label="navigation">☰</button>
                <span data-text="workspace">Workspace / Dashboard</span>
            </div>
            <div class="toolbar">
                <button type="button" id="language" lang="mr">मराठी</button>
                <button type="button" id="theme" aria-pressed="false" data-text="theme">Dark theme</button>
            </div>
        </header>
        <main id="overview" tabindex="-1">
            <section class="hero" aria-labelledby="title">
                <div>
                    <h1 id="title" data-text="title">GIS Dashboard</h1>
                    <p data-text="description">Explore geographic records, track their status and export filtered results.</p>
                </div>
                <button type="button" class="primary" id="import" data-text="import">Import Excel or GeoJSON</button>
                <input type="file" id="geojson" accept=".xlsx,.geojson,.json,application/geo+json,application/json" hidden>
            </section>
            <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
            <form class="panel filters" id="filters" aria-label="Filters" data-label="filters">
                <label><span data-text="from">From</span><input id="from" type="date"></label>
                <label><span data-text="to">To</span><input id="to" type="date"></label>
                <label id="state-filter" hidden><span data-text="state">State / UT</span><select id="state"></select></label>
                <label><span id="status-label" data-text="status">Status</span><select id="status"><option value="" data-text="all">All statuses</option><option value="complete" data-text="complete">Complete</option><option value="pending" data-text="pending">Pending</option><option value="other" data-text="other">Unspecified</option></select></label>
                <button type="reset" data-text="reset">Reset filters</button>
            </form>
            <section class="kpis" aria-label="Summary" data-label="summary">
                <article class="panel kpi"><span class="badge-icon" aria-hidden="true">◫</span><strong id="total">—</strong><span data-text="records">Records</span></article>
                <article class="panel kpi"><span class="badge-icon success" aria-hidden="true">✓</span><strong id="complete">—</strong><span id="complete-label" data-text="complete">Complete</span></article>
                <article class="panel kpi"><span class="badge-icon warning" aria-hidden="true">◷</span><strong id="pending">—</strong><span id="pending-label" data-text="pending">Pending</span></article>
            </section>
            <section id="analytics" class="analytics" aria-label="Analytics" data-label="analytics">
                <article class="panel plot-panel">
                    <h2 id="plot-title" data-text="plot">Location overview</h2>
                    <p id="plot-help" data-text="plotHelp">Longitude and latitude · point records only · no basemap</p>
                    <div id="plot" class="plot" role="img" aria-label="Location overview"></div>
                </article>
                <article class="panel breakdown">
                    <h2 id="breakdown-title" data-text="breakdown">Status breakdown</h2>
                    <div id="bars"></div>
                </article>
            </section>
            <section id="records" class="panel data-panel" aria-labelledby="records-title">
                <div class="table-header">
                    <h2 id="records-title" data-text="records">Records</h2>
                    <div class="toolbar"><input form="filters" type="search" id="search" aria-label="Search records" data-label="search" data-placeholder="search" placeholder="Search records"><button id="export" type="button" data-text="export" disabled>Export CSV</button></div>
                </div>
                <div class="table-scroll" tabindex="0" role="region" aria-labelledby="records-title">
                    <table>
                        <thead><tr>
                            <th scope="col" aria-sort="ascending"><button type="button" data-sort="name" data-text="name">Name</button></th>
                            <th scope="col" hidden><button type="button" data-sort="state" data-text="state">State / UT</button></th>
                            <th scope="col" hidden><button type="button" data-sort="lgd" data-text="lgd">LGD code</button></th>
                            <th scope="col" hidden><button type="button" data-sort="localName" data-text="localName">Local name</button></th>
                            <th scope="col"><button type="button" data-sort="status" data-text="status">Status</button></th>
                            <th scope="col"><button type="button" data-sort="date" data-text="date">Date</button></th>
                            <th scope="col" id="coordinates-heading" data-text="coordinates">Coordinates</th>
                        </tr></thead>
                        <tbody id="rows"></tbody>
                    </table>
                </div>
                <div class="pagination">
                    <span id="count" role="status"></span>
                    <div class="toolbar"><button type="button" id="prev" data-text="prev" disabled>Previous</button><button type="button" id="next" data-text="next" disabled>Next</button></div>
                </div>
            </section>
        </main>
    </div>
</body>
</html>
