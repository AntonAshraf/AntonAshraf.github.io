---
title: Barcode detector
year: 2025
type: Vision and AI
summary: Finds a barcode in a photo with a fine-tuned YOLO model, cuts it out with SAM 2, cleans it up and decodes it. Runs as a Flask web app.
featured: 3
demo: barcode
image: barcode.webp
alt: A product held in one hand with its barcode outlined and decoded
boxes: # x, y, width, height in % of the image, then an optional label
  - [33.0, 64.8, 26.6, 15.5, "6223012481771"]
repo: https://github.com/AntonAshraf/Barcode-segmentation
video: https://youtu.be/r7SD8zljK4w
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
