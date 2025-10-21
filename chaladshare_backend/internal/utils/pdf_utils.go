// package utils

// import (
// 	"fmt"
// 	"image/png"
// 	"os"
// 	"path/filepath"

// 	"github.com/unidoc/unipdf/v3/common"
// 	"github.com/unidoc/unipdf/v3/model"
// 	"github.com/unidoc/unipdf/v3/render"
// )

// func init() {
// 	common.SetLogger(common.NewConsoleLogger(common.LogLevelInfo))
// }

// func ConvertPDFToImages(pdfPath, outputDir string) ([]string, error) {
// 	// สร้างโฟลเดอร์
// 	if err := os.MkdirAll(outputDir, os.ModePerm); err != nil {
// 		return nil, fmt.Errorf("สร้างโฟลเดอร์ภาพไม่สำเร็จ: %v", err)
// 	}

// 	// เปิด PDF
// 	f, err := os.Open(pdfPath)
// 	if err != nil {
// 		return nil, err
// 	}
// 	defer f.Close()

// 	pdfReader, err := model.NewPdfReader(f)
// 	if err != nil {
// 		return nil, err
// 	}

// 	numPages, err := pdfReader.GetNumPages()
// 	if err != nil {
// 		return nil, err
// 	}

// 	var imageFiles []string
// 	baseName := filepath.Base(pdfPath)
// 	baseName = baseName[:len(baseName)-4] // ตัด .pdf

// 	// Render แต่ละหน้า
// 	device := render.NewImageDevice()

// 	for i := 1; i <= numPages; i++ {
// 		page, err := pdfReader.GetPage(i)
// 		if err != nil {
// 			return nil, err
// 		}

// 		img, err := device.Render(page)
// 		if err != nil {
// 			return nil, err
// 		}

// 		outputFile := filepath.Join(outputDir, fmt.Sprintf("%s_page_%d.png", baseName, i))

// 		imgFile, err := os.Create(outputFile)
// 		if err != nil {
// 			return nil, err
// 		}

// 		err = png.Encode(imgFile, img)
// 		imgFile.Close()
// 		if err != nil {
// 			return nil, err
// 		}

// 		imageFiles = append(imageFiles, outputFile)
// 	}

//		return imageFiles, nil
//	}

package utils

import (
	"fmt"
	"image"
	"image/jpeg"
	"image/png"
	"os"
	"path/filepath"

	"github.com/unidoc/unipdf/v3/common"
	"github.com/unidoc/unipdf/v3/model"
	"github.com/unidoc/unipdf/v3/render"
)

func init() {
	common.SetLogger(common.NewConsoleLogger(common.LogLevelInfo))
}

// ConvertPDFToImages แปลง PDF เป็นภาพ โดยเลือก dpi และ format ("png"|"jpg")
func ConvertPDFToImages(pdfPath, outputDir string, dpi int, format string, jpgQuality int) ([]string, error) {
	if err := os.MkdirAll(outputDir, os.ModePerm); err != nil {
		return nil, fmt.Errorf("สร้างโฟลเดอร์ภาพไม่สำเร็จ: %v", err)
	}

	f, err := os.Open(pdfPath)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	pdfReader, err := model.NewPdfReader(f)
	if err != nil {
		return nil, err
	}

	numPages, err := pdfReader.GetNumPages()
	if err != nil {
		return nil, err
	}

	baseName := filepath.Base(pdfPath)
	if len(baseName) > 4 && baseName[len(baseName)-4:] == ".pdf" {
		baseName = baseName[:len(baseName)-4]
	}

	device := render.NewImageDevice()

	var imageFiles []string
	for i := 1; i <= numPages; i++ {
		page, err := pdfReader.GetPage(i)
		if err != nil {
			return nil, fmt.Errorf("อ่านหน้า %d ล้มเหลว: %w", i, err)
		}

		// 1) คำนวณความกว้างภาพตาม DPI ที่ต้องการ
		mb, err := page.GetMediaBox()
		if err != nil {
			return nil, fmt.Errorf("อ่าน media box หน้า %d ล้มเหลว: %w", i, err)
		}
		pageWidthPt := float64(mb.Urx - mb.Llx) // หรือ mb.Width()
		targetWidthPx := int((pageWidthPt / 72.0) * float64(dpi))
		if targetWidthPx < 1 {
			targetWidthPx = 1
		}
		device.OutputWidth = targetWidthPx

		// 2) Render
		img, err := device.Render(page)
		if err != nil {
			return nil, fmt.Errorf("เรนเดอร์หน้า %d ล้มเหลว: %w", i, err)
		}

		// 3) บันทึกไฟล์ภาพ
		ext := "png"
		if format == "jpg" || format == "jpeg" {
			ext = "jpg"
		}
		outputFile := filepath.Join(outputDir, fmt.Sprintf("%s_page_%d.%s", baseName, i, ext))

		if err := saveImage(img, outputFile, ext, jpgQuality); err != nil {
			return nil, fmt.Errorf("บันทึกภาพหน้า %d ล้มเหลว: %w", i, err)
		}

		imageFiles = append(imageFiles, outputFile)
	}

	return imageFiles, nil
}

func saveImage(img image.Image, path, ext string, jpgQuality int) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()

	switch ext {
	case "jpg", "jpeg":
		if jpgQuality <= 0 || jpgQuality > 100 {
			jpgQuality = 92
		}
		return jpeg.Encode(f, img, &jpeg.Options{Quality: jpgQuality})
	default: // png
		return png.Encode(f, img)
	}
}
