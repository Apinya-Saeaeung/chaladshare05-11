# # utils/pdf_to_png.py
# from pdf2image import convert_from_path
# import os
# import sys

# def pdf_to_png(pdf_path, output_dir, dpi=300):
#     os.makedirs(output_dir, exist_ok=True)
#     images = convert_from_path(pdf_path, dpi=dpi, fmt='png')

#     output_files = []
#     base_name = os.path.splitext(os.path.basename(pdf_path))[0]

#     for i, img in enumerate(images, start=1):
#         output_file = os.path.join(output_dir, f"{base_name}_page_{i}.png")
#         img.save(output_file, "PNG")
#         output_files.append(output_file)

#     return output_files

# if __name__ == "__main__":
#     # ใช้แบบ: python utils/pdf_to_png.py input.pdf output_dir [dpi]
#     pdf_path = sys.argv[1]
#     output_dir = sys.argv[2]
#     dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 300
#     files = pdf_to_png(pdf_path, output_dir, dpi)
#     for f in files:
#         print(f)
