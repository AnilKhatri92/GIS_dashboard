# GIS Dashboard

A Spring MVC and JSP dashboard for exploring GeoJSON records and Indian district Excel workbooks. It starts empty; no sample or production data is bundled. Imported records are cleared when the page reloads. GeoJSON is parsed in the browser; Excel is uploaded to the dashboard server for parsing and is not saved by the application.

## Run locally

With Java 17 or newer and Maven:

```powershell
mvn package
java -jar target/gis-dashboard-1.0.0.war
```

Open http://localhost:8080. The server listens on the loopback interface by default.

## Import and explore

Choose **Import Excel or GeoJSON**. For a district workbook, select an `.xlsx` with `State Name`, `District LGD Code`, and `District Name (In English)` headers. Include `State Code` to join to the India map. The dashboard also reads `District Name (In Local language)` and `Pesa Status` if present. Filter by state or PESA status, or search by district name, local name, state, or LGD code. Imports are limited to 10 MB and 10,000 districts.

Select a state shape or its count in the adjacent list to drill down to its district map. Select a district shape or list entry to see its workbook details. Use **Back to India** to restore the national view without clearing the other filters. Rows without matching boundaries remain in the lists and counts; the app does not infer boundaries by name. The workbook does not contain block, subdistrict, or village data.

The map uses locally bundled, simplified [LGD state](https://github.com/ramSeraph/indian_admin_boundaries/releases/tag/states) and [LGD district](https://github.com/ramSeraph/indian_admin_boundaries/releases/tag/districts) boundary snapshots from the Indian Admin Boundaries releases, sourced from LGD/BharatMaps and credited to DataMeet and the original government sources. The releases label these assets CC0 1.0. Boundaries are simplified for display and may differ from the workbook's edition.

For geographic data, select a GeoJSON FeatureCollection (up to 10 MB and 10,000 features). Each feature can include these optional properties:

| Property | Format |
| --- | --- |
| `name` | Text record label |
| `status` | `complete` or `pending`; other values appear as unspecified |
| `date` | Calendar date in `YYYY-MM-DD` format |

Valid Point geometries appear in the longitude/latitude plot. Other features remain searchable in the table but do not appear as points. The plot is not a basemap. Filters update counts, the plot and the records table together. CSV export includes all filtered rows, not just the current page.

## Scope

This is a new local application, not a port of an existing dashboard. It does not implement authentication, roles, a database, server-side tables, activity feeds, or external notifications. Bootstrap, jQuery, DataTables and Chosen are not required for the local viewer; no external frontend assets are loaded.
