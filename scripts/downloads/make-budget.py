"""Makes public/downloads/monthly-budget.xlsx. Needs: python3 -m pip install openpyxl"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

GROUPS = [
    ("Money in", ["Salary", "Other income"]),
    ("Needs", ["Rent or home loan", "Groceries", "Electricity, gas and water", "Phone and internet", "Travel",
               "Medicine and insurance", "School or college fees", "Other loan payments"]),
    ("Wants", ["Eating out", "Shopping", "Subscriptions", "Trips and gifts", "Other"]),
    ("Savings", ["Emergency fund", "Investments", "Other savings"]),
]
MONEY = '[>=10000000]"₹"##\\,##\\,##\\,##0;[>=100000]"₹"##\\,##\\,##0;"₹"#,##0'
fill = lambda c: PatternFill("solid", fgColor=c)
font = lambda **k: Font(name="Arial", **{"size": 11, "color": "121629", **k})
line = Border(bottom=Side(style="thin", color="D5D8E4"))

book = Workbook()
s = book.active
s.title = "Budget"
s.sheet_view.showGridLines = False
for col, width in zip("ABCD", (34, 18, 18, 18)):
    s.column_dimensions[col].width = width


def row(n, values, bold=False, color=None, back=None, height=21):
    s.row_dimensions[n].height = height
    for col, value in zip("ABCD", values):
        c = s[f"{col}{n}"]
        c.value, c.border = value, line
        c.font = font(bold=bold, **({"color": color} if color else {}))
        c.alignment = Alignment(horizontal="left" if col == "A" else "right", vertical="center")
        if col != "A":
            c.number_format = MONEY
        if back:
            c.fill = fill(back)


s["A1"], s["A1"].font = "Monthly budget", font(size=24, bold=True)
s.row_dimensions[1].height = 36
s["A2"], s["A2"].font = "Type in the yellow boxes. Everything else adds itself up.", font(color="565C73")
s["C2"], s["C2"].font, s["C2"].alignment = "Month", font(bold=True), Alignment(horizontal="right")
s["D2"].fill, s["D2"].font, s["D2"].alignment = fill("FFF3C4"), font(), Alignment(horizontal="right")

n, total = 11, {}
for name, items in GROUPS:
    row(n, [name, "Plan", "Actual", "Difference"], bold=True, color="FFFFFF", back="2F4BFF")
    first = n + 1
    for item in items:
        n += 1
        row(n, [item, None, None, f"=B{n}-C{n}" if name in ("Needs", "Wants") else f"=C{n}-B{n}"])
        s[f"B{n}"].fill = s[f"C{n}"].fill = fill("FFF3C4")
    n += 1
    row(n, [f"Total {name.lower()}"] + [f"=SUM({c}{first}:{c}{n - 1})" for c in "BCD"], bold=True, back="F1F2F6")
    total[name] = n
    n += 2
last = n - 2
s[f"A{last + 1}"], s[f"A{last + 1}"].font = "A minus sign in Difference means you missed your plan.  dattatraydagale.com", font(size=11, color="565C73")

row(4, ["Summary", "Plan", "Actual", "Share of income"], bold=True, color="FFFFFF", back="121629")
for i, (name, _) in enumerate(GROUPS, 5):
    t = total[name]
    row(i, [name, f"=B{t}", f"=C{t}", f'=IF(C{total["Money in"]}=0,"",C{t}/C{total["Money in"]})'])
    s[f"D{i}"].number_format = "0%"
row(9, ["Left over", "=B5-B6-B7-B8", "=C5-C6-C7-C8", '=IF(C5=0,"",C9/C5)'], bold=True, back="FFD43B", height=26)
s["D9"].number_format = "0%"

numbers = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True,
                         showErrorMessage=True, errorTitle="Numbers only", error="Type an amount, such as 5000.")
numbers.add(f"B12:C{last - 1}")
s.add_data_validation(numbers)
s.freeze_panes = "A5"
s.print_area = f"A1:D{last + 1}"
s.page_setup.paperSize, s.page_setup.fitToWidth, s.page_setup.fitToHeight = s.PAPERSIZE_A4, 1, 1
s.sheet_properties.pageSetUpPr.fitToPage = True
s.print_options.horizontalCentered = True
book.properties.creator, book.properties.title = "Dattatray Dagale", "Monthly budget"
book.save(Path(__file__).parents[2] / "public/downloads/monthly-budget.xlsx")
