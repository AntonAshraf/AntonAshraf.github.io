---
title: Barcode detector
year: 2025
type: Vision and AI
summary: Finds a barcode in a photo with a fine-tuned YOLO model, cuts it out with SAM 2, cleans it up and decodes it. Runs as a Flask web app.
why: "Reads a barcode that is tilted or on a curved bottle, without lining it up by hand."
links:
  - { icon: image, label: Screenshots, url: "https://github.com/AntonAshraf/Barcode-segmentation#screenshots" }
  - { icon: layers, label: Dataset, url: "https://universe.roboflow.com/my-workspace-n464v/barcode-detection-mziov" }
featured: 5
demo: barcode
image: barcode.webp
alt: A product held in one hand with its barcode outlined and decoded
boxes: # x, y, width, height in % of the image, then an optional label
  - [33.0, 64.8, 26.6, 15.5, "6223012481771"]
repo: https://github.com/AntonAshraf/Barcode-segmentation
video: https://youtu.be/r7SD8zljK4w
role: Developer
highlights:
  - { icon: target, value: "99.4%", label: "mAP50 on 1,164 validation images" }
  - { icon: image, value: "11,823", label: "training images" }
  - { icon: chart, value: "97.9 / 98.9%", label: "precision and recall" }
  - { icon: layers, value: "11.1 million", label: "parameters, trained for 30 epochs" }
related: [ducky-cart, cart-pcb]
tech:
  Python: Ties the whole pipeline together
  YOLO: YOLOv8s, fine-tuned to find barcodes in a photo
  SAM 2: Cuts the barcode out along its exact outline
  OpenCV: Grayscale and binarization before decoding
  PyTorch: Runs both models
  Flask: Web page for uploading a photo and seeing each step
media:
  - src: barcode-pipeline.webp
    alt: "Pipeline diagram: cart camera, YOLOv8s, SAM 2, preprocessing, pyzbar, product identification"
    caption: The pipeline, from the project repository. It starts at a shopping cart and ends with a product in the basket.
---

1. **Detect.** YOLOv8s, fine-tuned on a barcode dataset with heavy augmentation, returns a bounding box.
2. **Segment.** SAM 2 takes the center of that box as a prompt and returns a mask of the barcode.
3. **Clean up.** The cutout is converted to grayscale and binarized at a threshold of 90.
4. **Decode.** pyzbar reads the bars and returns the product number.

**The numbers.** YOLOv8s was trained for 30 epochs at 640 pixels. On 1,164 images it had not seen, it reached 97.9% precision, 98.9% recall, 99.4% mAP50 and 90.5% mAP50-95. These come from the training log in the repository.

**Why segment as well?** A box around a tilted barcode also catches the background, which confuses the decoder. SAM 2 cuts along the real outline, so only bars reach the reader.
