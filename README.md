# GIS Dashboard

An English/Marathi Spring MVC and JSP dashboard for exploring GeoJSON records and Indian district Excel workbooks. It starts empty; no sample or production data is bundled. Imported records are cleared when the page reloads. GeoJSON is parsed in the browser; Excel is uploaded to the dashboard server for parsing and is not saved by the application.

## Run locally

With Java 17 or newer and Maven:

```powershell
mvn package
java -jar target/gis-dashboard-1.0.0.war
```

Open http://localhost:8080. The server listens on the loopback interface by default.

## Import and explore

Choose **Import Excel or GeoJSON**. For a district workbook, select an `.xlsx` with `State Name`, `District LGD Code`, and `District Name (In English)` headers. The dashboard also reads `District Name (In Local language)` and `Pesa Status` if present. Filter by state or PESA status, or search by district name, local name, state, or LGD code. Excel files without coordinates show district counts by state instead of a location plot. Imports are limited to 10 MB and 10,000 districts.

For geographic data, select a GeoJSON FeatureCollection (up to 10 MB and 10,000 features). Each feature can include these optional properties:

| Property | Format |
| --- | --- |
| `name` | Text record label |
| `status` | `complete` or `pending`; other values appear as unspecified |
| `date` | Calendar date in `YYYY-MM-DD` format |

Valid Point geometries appear in the longitude/latitude plot. Other features remain searchable in the table but do not appear as points. The plot is not a basemap. Filters update counts, the plot and the records table together. CSV export includes all filtered rows, not just the current page.

## Scope

This is a new local application, not a port of an existing dashboard. It does not implement authentication, roles, a database, server-side tables, activity feeds, or external notifications. Bootstrap, jQuery, DataTables and Chosen are not required for the local viewer; no external frontend assets are loaded.
