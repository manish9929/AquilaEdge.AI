"""One-page AVLOKTRA line-kit brochure. Honest claims only: no invented FPS, clients, or kit photos."""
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
c.setTitle("AVLOKTRA Plug-and-Play Inspection Kit")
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
c.drawString(16 * mm, y, "Plug-and-play line inspection kit")
y -= 7 * mm
c.setFont("Body", 10)
c.setFillColorRGB(0.22, 0.25, 0.30)
text = c.beginText(16 * mm, y)
text.setFont("Body", 10)
text.setLeading(14)
for line in [
    "A compact NVIDIA Jetson box and a camera we mount above your conveyor or packing table.",
    "We set the angle, distance, and focus. Counting and defect checks run on the box.",
    "Existing CCTV is the later option, for safety zones and gates, not for the first line.",
]:
    text.textLine(line)
c.drawText(text)

y = text.getY() - 8 * mm
c.setFillColorRGB(0.37, 0.20, 0.55)
c.setFont("BodyBold", 11)
c.drawString(16 * mm, y, "What we install")
y -= 6 * mm
c.setFillColorRGB(0.18, 0.20, 0.25)
c.setFont("Body", 10)
for line in [
    "Compact edge AI box  —  NVIDIA Jetson, low power, processes the camera on site.",
    "Dedicated vision camera  —  close-up view of the items, not a wide ceiling CCTV.",
    "Custom mount and enclosure  —  built to sit over your line or inspection table.",
    "Local screen  —  live counts or defect flags on a monitor. Shift summary after tuning.",
]:
    c.drawString(16 * mm, y, line)
    y -= 5.4 * mm

y -= 3 * mm
c.setFillColorRGB(0.37, 0.20, 0.55)
c.setFont("BodyBold", 11)
c.drawString(16 * mm, y, "Founding pilot")
y -= 6 * mm
c.setFillColorRGB(0.18, 0.20, 0.25)
c.setFont("Body", 10)
for line in [
    "Test the kit on 1 conveyor or table for 7 days. No hardware charge for the trial.",
    "If the kit must travel outstation, a refundable security deposit is agreed before it ships.",
    "You pay only if the pilot hits the accuracy target set after we see your line.",
    "Send a 30-second video of the belt. A founder handles setup and tuning.",
]:
    c.drawString(16 * mm, y, line)
    y -= 5.4 * mm

y -= 3 * mm
c.setFillColorRGB(0.37, 0.20, 0.55)
c.setFont("BodyBold", 11)
c.drawString(16 * mm, y, "What this brochure does not claim")
y -= 6 * mm
c.setFillColorRGB(0.18, 0.20, 0.25)
c.setFont("Body", 10)
for line in [
    "No client logos, and no published FPS, power, or install-time figure until measured on this kit.",
    "The website 3D view is a setup preview. It is not a live factory camera.",
    "Accuracy depends on the product, lighting, and how items sit on the belt.",
]:
    c.drawString(16 * mm, y, line)
    y -= 5.4 * mm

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
    "NDA before any footage is shared. Detection on the line kit is designed to stay on the box.",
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
