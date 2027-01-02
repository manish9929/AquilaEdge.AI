"""One-page AVLOKTRA brochure (counting, annotation, robotic sorting roadmap). Honest claims only: no invented FPS, clients, or kit photos."""
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

OUT = r"public/assets/docs/avloktra-inspection-kit.pdf"
LOGO = r"public/assets/img/logo-mark.png"

pdfmetrics.registerFont(TTFont("Body", r"C:\Windows\Fonts\segoeui.ttf"))
pdfmetrics.registerFont(TTFont("BodyBold", r"C:\Windows\Fonts\segoeuib.ttf"))

W, H = A4
c = canvas.Canvas(OUT, pagesize=A4)
c.setTitle("AVLOKTRA AI Object Counting, Annotation and Robotic Sorting")
c.setAuthor("AVLOKTRA")

c.setFillColorRGB(1, 1, 1)
c.rect(0, 0, W, H, fill=1, stroke=0)
c.setFillColorRGB(0.37, 0.20, 0.55)
c.rect(0, H - 8 * mm, W, 8 * mm, fill=1, stroke=0)

y = H - 23 * mm
c.drawImage(LOGO, 16 * mm, y - 2.5 * mm, width=10 * mm, height=10 * mm, mask="auto", preserveAspectRatio=True)
c.setFillColorRGB(0.06, 0.07, 0.10)
c.setFont("BodyBold", 18)
c.drawString(28.5 * mm, y, "AVLOKTRA")
c.setFont("BodyBold", 10)
c.setFillColorRGB(0.37, 0.20, 0.55)
c.drawRightString(W - 16 * mm, y + 1.5, "Founding pilot  |  first 3 plants")

y -= 12 * mm
c.setFillColorRGB(0.06, 0.07, 0.10)
c.setFont("BodyBold", 16)
c.drawString(16 * mm, y, "AI object counting, with proof for every count")
y -= 7 * mm
c.setFont("Body", 10)
c.setFillColorRGB(0.22, 0.25, 0.30)
text = c.beginText(16 * mm, y)
text.setFont("Body", 10)
text.setLeading(14)
for line in [
    "A camera and a compact NVIDIA Jetson box count the cartons, bags, bottles, or parts on your",
    "conveyor, packing table, or loading bay. Each count keeps a photo, a shift total, and a mismatch alert.",
]:
    text.textLine(line)
c.drawText(text)

def section(title, lines):
    global y
    y -= 4 * mm
    c.setFillColorRGB(0.37, 0.20, 0.55)
    c.setFont("BodyBold", 11)
    c.drawString(16 * mm, y, title)
    y -= 6 * mm
    c.setFillColorRGB(0.18, 0.20, 0.25)
    c.setFont("Body", 10)
    for line in lines:
        c.drawString(16 * mm, y, line)
        y -= 5.4 * mm

y = text.getY() - 2 * mm
section("Object counting (main service)", [
    "Count cartons, sacks and bags, bottles, cups, pallets, produce, and small parts.",
    "Live total on a monitor, shift summary by CSV or WhatsApp, saved photo evidence.",
    "Alert when the count does not match the order or challan quantity you give us.",
    "Our own camera and Jetson box, mounted above the line. Counting runs on the box, offline.",
])
section("Data annotation", [
    "Bounding boxes, polygons, masks, keypoints, and tracking, with a second-pass QA review.",
    "Delivered as COCO, YOLO, VOC, or mask files. Free sample batch. NDA before any files.",
])
section("Robotic sorting (roadmap)", [
    "Counting and classification come first. A robotic picker is planned as the next step.",
    "Prototype stage, no delivery date promised. Early-partner list open for sorting lines.",
])
section("Founding pilot  |  first 3 plants", [
    "Test the kit on 1 conveyor or table for 7 days. No hardware charge for the trial.",
    "If the kit must travel outstation, a refundable security deposit is agreed before it ships.",
    "You pay only if the pilot hits the accuracy target set after we see your line.",
    "Send a 30-second video of what you want counted. A founder handles setup and tuning.",
])
section("What this brochure does not claim", [
    "No client logos, and no published accuracy, FPS, power, or install-time figure until measured.",
    "Accuracy depends on the product, lighting, and how items sit on the belt.",
])

y -= 4 * mm
c.setFillColorRGB(0.37, 0.20, 0.55)
c.setFont("BodyBold", 11)
c.drawString(16 * mm, y, "Who you talk to")
y -= 6 * mm
c.setFillColorRGB(0.18, 0.20, 0.25)
c.setFont("Body", 10)
for line in [
    "Manish Sharma, Founder & CTO  —  +91 98285 80290  —  computer vision and industrial deployment",
    "Dharmik Patel, Technical Advisor  —  MTech, Vision & Intelligent Systems (IIT Kharagpur)",
    "NDA before any footage is shared. Counting on the line kit is designed to stay on the box.",
]:
    c.drawString(16 * mm, y, line)
    y -= 5.4 * mm

c.setStrokeColorRGB(0.86, 0.88, 0.91)
c.line(16 * mm, 18 * mm, W - 16 * mm, 18 * mm)
c.setFillColorRGB(0.42, 0.45, 0.50)
c.setFont("Body", 8)
c.drawString(16 * mm, 12 * mm, "AVLOKTRA  ·  2027  ·  Forward this page on WhatsApp to the person who owns the line.")
c.save()
print(OUT)
