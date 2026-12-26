package in.gis.dashboard;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class DistrictImportController {
    private static final String DISTRICT = "district name in english";
    private static final String STATE = "state name";
    private static final String STATE_CODE = "state code";
    private static final String LGD = "district lgd code";
    private static final String LOCAL_NAME = "district name in local language";
    private static final String PESA = "pesa status";

    @PostMapping(path = "/district-import", consumes = "multipart/form-data")
    public List<District> districts(@RequestParam("file") MultipartFile file) {
        try (var input = file.getInputStream(); var workbook = new XSSFWorkbook(input)) {
            var formatter = new DataFormatter(Locale.ROOT);
            formatter.setUseCachedValuesForFormulaCells(true);
            for (var sheet : workbook) {
                for (var row : sheet) {
                    var columns = new HashMap<String, Integer>();
                    for (var cell : row) {
                        var heading = formatter.formatCellValue(cell).toLowerCase(Locale.ROOT)
                                .replaceAll("[^a-z0-9]+", " ").trim();
                        columns.putIfAbsent(heading, cell.getColumnIndex());
                    }
                    if (columns.keySet().containsAll(List.of(DISTRICT, STATE, LGD))) {
                        return readDistricts(sheet, row.getRowNum(), columns, formatter);
                    }
                }
            }
        } catch (IOException | RuntimeException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read district workbook", exception);
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "District headers not found");
    }

    private List<District> readDistricts(Iterable<Row> sheet, int headerRow, Map<String, Integer> columns,
            DataFormatter formatter) {
        var districts = new ArrayList<District>();
        for (var row : sheet) {
            if (row.getRowNum() <= headerRow) {
                continue;
            }
            var name = value(row, columns, DISTRICT, formatter);
            var state = value(row, columns, STATE, formatter);
            var lgd = value(row, columns, LGD, formatter);
            if (!name.isEmpty() && !state.isEmpty() && !lgd.isEmpty()) {
                districts.add(new District(name, value(row, columns, LOCAL_NAME, formatter), state,
                        value(row, columns, STATE_CODE, formatter), lgd,
                        value(row, columns, PESA, formatter)));
                if (districts.size() > 10000) {
                    throw new IllegalArgumentException("Too many district records");
                }
            }
        }
        return districts;
    }

    private String value(Row row, Map<String, Integer> columns, String key, DataFormatter formatter) {
        var index = columns.get(key);
        return index == null ? "" : formatter.formatCellValue(row.getCell(index)).trim();
    }

    public record District(String name, String localName, String state, String stateCode, String lgd, String pesa) {}
}
