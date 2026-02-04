import toast from 'react-hot-toast';

export type ExportFormat = 'png' | 'pdf';

interface ExportOptions {
  filename?: string;
  quality?: number;
  width?: number;
  height?: number;
}

/**
 * Export Service cho Analytics Charts
 * Sử dụng browser native APIs để export charts
 */
class ExportService {
  
  /**
   * Export chart element thành PNG image
   */
  async exportToPNG(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    const {
      filename = `chart-export-${Date.now()}`,
      quality = 1.0,
      width = element.offsetWidth * 2, // 2x resolution
      height = element.offsetHeight * 2
    } = options;

    try {
      // Hiển thị toast loading
      const loadingToast = toast.loading('🖼️ Đang xuất PNG...');

      // Dynamic import html2canvas để tránh bundle size issue
      const html2canvas = await this.loadHtml2Canvas();
      
      const canvas = await html2canvas(element, {
        scale: 2, // High DPI
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        width: width / 2,
        height: height / 2,
        scrollX: 0,
        scrollY: 0
      });

      // Chuyển canvas thành blob
      canvas.toBlob((blob) => {
        if (blob) {
          this.downloadBlob(blob, `${filename}.png`);
          toast.success('✅ Xuất PNG thành công!', { id: loadingToast });
        } else {
          throw new Error('Không thể tạo PNG blob');
        }
      }, 'image/png', quality);

    } catch (error) {
      console.error('Export PNG error:', error);
      toast.error('❌ Lỗi khi xuất PNG');
      throw error;
    }
  }

  /**
   * Export Hybrid SVG - Canvas background + Vector chart elements
   */
  async exportToSVG(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    const { filename = `chart-export-${Date.now()}` } = options;

    try {
      const loadingToast = toast.loading('🎨 Đang xuất Hybrid SVG...');

      // Step 1: Capture layout với html2canvas cho accuracy
      const html2canvas = await this.loadHtml2Canvas();
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        height: element.scrollHeight,
        width: element.scrollWidth
      });

      // Step 2: Tạo SVG container
      const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      svgElement.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
      svgElement.setAttribute('width', canvas.width.toString());
      svgElement.setAttribute('height', canvas.height.toString());
      svgElement.setAttribute('viewBox', `0 0 ${canvas.width} ${canvas.height}`);

      // Step 3: Add canvas as background image cho layout chính xác
      const backgroundImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      backgroundImage.setAttribute('x', '0');
      backgroundImage.setAttribute('y', '0');
      backgroundImage.setAttribute('width', canvas.width.toString());
      backgroundImage.setAttribute('height', canvas.height.toString());
      backgroundImage.setAttribute('href', canvas.toDataURL('image/png', 0.8));
      backgroundImage.setAttribute('opacity', '1');
      svgElement.appendChild(backgroundImage);

      // Step 4: Extract và overlay vector chart elements từ Recharts
      const svgCharts = element.querySelectorAll('svg');
      const containerRect = element.getBoundingClientRect();
      const scale = canvas.width / element.offsetWidth;

      svgCharts.forEach((chartSvg, index) => {
        try {
          const chartRect = chartSvg.getBoundingClientRect();
          const relativeX = (chartRect.left - containerRect.left) * scale;
          const relativeY = (chartRect.top - containerRect.top) * scale;

          // Extract paths và shapes quan trọng
          const paths = chartSvg.querySelectorAll('path[d]');
          const circles = chartSvg.querySelectorAll('circle');
          const rects = chartSvg.querySelectorAll('rect');

          if (paths.length > 0 || circles.length > 0 || rects.length > 0) {
            const chartGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            chartGroup.setAttribute('transform', `translate(${relativeX}, ${relativeY}) scale(${scale})`);
            chartGroup.setAttribute('opacity', '0.9');

            // Add vector paths
            paths.forEach(path => {
              if (path.getAttribute('d') && path.getAttribute('d') !== 'M0,0') {
                const newPath = path.cloneNode(true) as SVGPathElement;
                chartGroup.appendChild(newPath);
              }
            });

            // Add circles (dots, markers)
            circles.forEach(circle => {
              const newCircle = circle.cloneNode(true) as SVGCircleElement;
              chartGroup.appendChild(newCircle);
            });

            // Add important rects (bars)
            rects.forEach(rect => {
              const fill = rect.getAttribute('fill');
              if (fill && fill !== 'none' && fill !== 'transparent') {
                const newRect = rect.cloneNode(true) as SVGRectElement;
                chartGroup.appendChild(newRect);
              }
            });

            if (chartGroup.children.length > 0) {
              svgElement.appendChild(chartGroup);
            }
          }
        } catch (error) {
          console.warn('Could not process chart SVG:', error);
        }
      });

      // Step 5: Add metadata
      const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      metadata.textContent = `Customer Analytics - ${new Date().toLocaleDateString('vi-VN')}`;
      svgElement.appendChild(metadata);

      // Step 6: Serialize và download
      const svgString = new XMLSerializer().serializeToString(svgElement);
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      
      this.downloadBlob(blob, `${filename}.svg`);
      toast.success('✅ Xuất Hybrid SVG thành công! Layout chính xác + Vector elements.', { id: loadingToast });

    } catch (error) {
      console.error('Export Hybrid SVG error:', error);
      toast.error('❌ Lỗi khi xuất Hybrid SVG');
      throw error;
    }
  }

  /**
   * Export single chart thành PDF
   */
  async exportToPDF(element: HTMLElement, options: ExportOptions = {}): Promise<void> {
    const { filename = `chart-export-${Date.now()}` } = options;

    try {
      const loadingToast = toast.loading('📄 Đang xuất PDF...');

      // Dynamic import jsPDF
      const { jsPDF } = await import('jspdf');
      const html2canvas = await this.loadHtml2Canvas();

      // Capture chart
      const canvas = await html2canvas(element, {
        scale: 1.5,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff'
      });

      // Create PDF - A4 landscape for single chart
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      
      // Calculate image size to fit page
      const imgAspectRatio = canvas.width / canvas.height;
      let imgWidth = pageWidth - (margin * 2);
      let imgHeight = imgWidth / imgAspectRatio;

      if (imgHeight > pageHeight - (margin * 2)) {
        imgHeight = pageHeight - (margin * 2);
        imgWidth = imgHeight * imgAspectRatio;
      }

      // Center image
      const imgX = (pageWidth - imgWidth) / 2;
      const imgY = (pageHeight - imgHeight) / 2;

      // Add image to PDF
      const imgData = canvas.toDataURL('image/jpeg', 0.9);
      pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth, imgHeight);

      // Add timestamp as image để support Vietnamese
      const timestampCanvas = document.createElement('canvas');
      const timestampCtx = timestampCanvas.getContext('2d');
      
      if (timestampCtx) {
        timestampCanvas.width = 300;
        timestampCanvas.height = 25;
        
        // Background
        timestampCtx.fillStyle = '#ffffff';
        timestampCtx.fillRect(0, 0, timestampCanvas.width, timestampCanvas.height);
        
        // Timestamp text
        const timestamp = new Date();
        const timeString = `Tạo lúc: ${timestamp.getDate()}/${timestamp.getMonth() + 1}/${timestamp.getFullYear()} ${timestamp.getHours()}:${timestamp.getMinutes().toString().padStart(2, '0')}`;
        timestampCtx.fillStyle = '#6b7280';
        timestampCtx.font = '12px system-ui, -apple-system, sans-serif';
        timestampCtx.textAlign = 'left';
        timestampCtx.fillText(timeString, 5, 15);
        
        // Add timestamp as image
        const timestampImgData = timestampCanvas.toDataURL('image/jpeg', 0.9);
        pdf.addImage(timestampImgData, 'JPEG', margin, pageHeight - 8, 80, 6);
      }

      // Save PDF
      pdf.save(`${filename}.pdf`);
      
      toast.success('✅ Xuất PDF thành công!', { id: loadingToast });

    } catch (error) {
      console.error('Export PDF error:', error);
      toast.error('❌ Lỗi khi xuất PDF');
      throw error;
    }
  }

  /**
   * Export tất cả charts trong page thành 1 file duy nhất
   */
  async exportAllCharts(format: ExportFormat): Promise<void> {
    try {
      const loadingToast = toast.loading('📊 Đang xuất tất cả biểu đồ...');

      // Tìm tất cả chart containers
      const chartElements = document.querySelectorAll('[data-chart-container]');
      
      if (chartElements.length === 0) {
        throw new Error('Không tìm thấy biểu đồ nào để xuất');
      }

      const filename = `analytics-dashboard-${Date.now()}`;

      // Export theo format được chọn
      switch (format) {
        case 'png':
          await this.exportAllChartsToPNG(chartElements, filename);
          break;
        case 'pdf':
          await this.exportAllChartsToPDF(chartElements, filename);
          break;
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

      toast.success(`✅ Đã xuất ${chartElements.length} biểu đồ vào 1 file!`, { id: loadingToast });

    } catch (error) {
      console.error('Export all charts error:', error);
      toast.error('❌ Lỗi khi xuất tất cả biểu đồ');
      throw error;
    }
  }

  /**
   * Export single chart theo format
   */
  async exportChart(element: HTMLElement, format: ExportFormat, options: ExportOptions = {}): Promise<void> {
    switch (format) {
      case 'png':
        return this.exportToPNG(element, options);
      case 'pdf':
        return this.exportToPDF(element, options);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Helper: Download blob as file
   */
  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Cleanup URL
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  /**
   * Helper: Load html2canvas dynamically
   */
  private async loadHtml2Canvas(): Promise<any> {
    try {
      // Thử import html2canvas nếu có
      const html2canvas = await import('html2canvas');
      return html2canvas.default;
    } catch (error) {
      // Fallback: Load từ CDN
      return this.loadHtml2CanvasFromCDN();
    }
  }

  /**
   * Helper: Load html2canvas từ CDN
   */
  private loadHtml2CanvasFromCDN(): Promise<any> {
    return new Promise((resolve, reject) => {
      if ((window as any).html2canvas) {
        resolve((window as any).html2canvas);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.onload = () => resolve((window as any).html2canvas);
      script.onerror = () => reject(new Error('Failed to load html2canvas'));
      document.head.appendChild(script);
    });
  }

  /**
   * Helper: Get comprehensive chart CSS for SVG export
   */
  private getChartCSS(): string {
    return `
      .recharts-wrapper {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .recharts-cartesian-axis-tick-value {
        font-size: 12px;
        fill: #6b7280;
        font-family: inherit;
      }
      .recharts-legend-wrapper {
        font-size: 12px;
        font-family: inherit;
      }
      .recharts-legend-item-text {
        font-size: 12px;
        fill: #374151;
        font-family: inherit;
      }
      .recharts-tooltip-wrapper {
        font-size: 12px;
        font-family: inherit;
      }
      .recharts-cartesian-grid line {
        stroke: #e5e7eb;
        stroke-dasharray: 3,3;
      }
      .recharts-cartesian-axis line {
        stroke: #6b7280;
      }
      .recharts-cartesian-axis-tick line {
        stroke: #6b7280;
      }
      text {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .recharts-default-legend {
        font-family: inherit;
      }
      .recharts-surface {
        background: #ffffff;
      }
    `;
  }


  /**
   * Export tất cả charts thành 1 file PNG
   */
  private async exportAllChartsToPNG(chartElements: NodeListOf<Element>, filename: string): Promise<void> {
    const html2canvas = await this.loadHtml2Canvas();
    
    // Tính toán layout cho combined image
    const margin = 20;
    const chartsPerRow = 1; // Stack vertically cho dễ đọc
    let totalWidth = 0;
    let totalHeight = margin;

    // Capture từng chart thành canvas
    const chartCanvases: { canvas: HTMLCanvasElement; title: string }[] = [];
    
    for (let i = 0; i < chartElements.length; i++) {
      const element = chartElements[i] as HTMLElement;
      const chartTitle = element.getAttribute('data-chart-title') || `Chart ${i + 1}`;
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0
      });

      chartCanvases.push({ canvas, title: chartTitle });
      
      totalWidth = Math.max(totalWidth, canvas.width);
      totalHeight += canvas.height + margin;
    }

    // Tạo combined canvas
    const combinedCanvas = document.createElement('canvas');
    const ctx = combinedCanvas.getContext('2d');
    
    if (!ctx) throw new Error('Cannot create canvas context');

    combinedCanvas.width = totalWidth + margin * 2;
    combinedCanvas.height = totalHeight;

    // Background trắng
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, combinedCanvas.width, combinedCanvas.height);

    // Vẽ từng chart với title tiếng Việt
    let currentY = margin;
    for (const { canvas, title } of chartCanvases) {
      const x = (combinedCanvas.width - canvas.width) / 2;
      
      // Map title to Vietnamese
      const titleMap: { [key: string]: string } = {
        // Analytics Dashboard Charts
        'revenue-chart': '💰 Doanh thu & Đơn hàng',
        'orders-chart': '📦 Chi tiết đơn hàng',
        'monthly-chart': '📊 Thống kê theo tháng',
        'status-chart': '🥧 Phân bố trạng thái',
        'activity-heatmap': '🔥 Hoạt động theo ngày',
        
        // Customer Analytics Charts
        'customer-ltv-table': '👑 Khách hàng có giá trị cao nhất (LTV)',
        'customer-segment-chart': '🎯 Phân khúc khách hàng',
        'customer-growth-chart': '📈 Tăng trưởng khách hàng theo tháng',
        'purchase-frequency-chart': '🛒 Tần suất mua hàng của khách hàng',
        'cohort-analysis-chart': '🔥 Phân tích Cohort - Độ giữ chân khách hàng'
      };
      const displayTitle = titleMap[title] || title;
      
      // Vẽ title
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(displayTitle, combinedCanvas.width / 2, currentY + 20);
      
      // Vẽ chart
      ctx.drawImage(canvas, x, currentY + 40);
      currentY += canvas.height + margin + 40;
    }

    // Download combined image
    combinedCanvas.toBlob((blob) => {
      if (blob) {
        this.downloadBlob(blob, `${filename}.png`);
      }
    }, 'image/png', 1.0);
  }

  /**
   * Export tất cả charts thành 1 file Hybrid SVG
   */
  private async exportAllChartsToSVG(chartElements: NodeListOf<Element>, filename: string): Promise<void> {
    try {
      const loadingToast = toast.loading('🎨 Đang tạo Hybrid SVG tổng hợp...');

      // Get parent container 
      const parentContainer = chartElements[0]?.closest('.container, .space-y-6, .space-y-8') as HTMLElement || 
                             chartElements[0]?.parentElement as HTMLElement;
      
      if (!parentContainer) {
        throw new Error('Không tìm thấy container chứa các biểu đồ');
      }

      // Step 1: Capture accurate layout với html2canvas
      const html2canvas = await this.loadHtml2Canvas();
      const canvas = await html2canvas(parentContainer, {
        backgroundColor: '#ffffff',
        scale: 1.2,
        useCORS: true,
        allowTaint: true,
        height: parentContainer.scrollHeight,
        width: parentContainer.scrollWidth
      });

      // Step 2: Create SVG container
      const combinedSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      combinedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      combinedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
      combinedSvg.setAttribute('width', canvas.width.toString());
      combinedSvg.setAttribute('height', canvas.height.toString());
      combinedSvg.setAttribute('viewBox', `0 0 ${canvas.width} ${canvas.height}`);

      // Step 3: Add canvas background cho layout chính xác
      const backgroundImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      backgroundImage.setAttribute('x', '0');
      backgroundImage.setAttribute('y', '0');
      backgroundImage.setAttribute('width', canvas.width.toString());
      backgroundImage.setAttribute('height', canvas.height.toString());
      backgroundImage.setAttribute('href', canvas.toDataURL('image/png', 0.85));
      combinedSvg.appendChild(backgroundImage);

      // Step 4: Overlay vector elements từ charts
      const allSvgElements = parentContainer.querySelectorAll('svg');
      const containerRect = parentContainer.getBoundingClientRect();
      const scale = canvas.width / parentContainer.offsetWidth;

      allSvgElements.forEach((chartSvg, index) => {
        try {
          const chartRect = chartSvg.getBoundingClientRect();
          const relativeX = (chartRect.left - containerRect.left) * scale;
          const relativeY = (chartRect.top - containerRect.top) * scale;

          // Extract key vector elements
          const paths = chartSvg.querySelectorAll('path[d]');
          const circles = chartSvg.querySelectorAll('circle');
          const lines = chartSvg.querySelectorAll('line');

          if (paths.length > 0 || circles.length > 0 || lines.length > 0) {
            const chartGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            chartGroup.setAttribute('transform', `translate(${relativeX}, ${relativeY}) scale(${scale})`);
            chartGroup.setAttribute('opacity', '0.8');

            // Add meaningful paths (charts, không phải background)
            paths.forEach(path => {
              const d = path.getAttribute('d');
              const fill = path.getAttribute('fill');
              const stroke = path.getAttribute('stroke');
              
              if (d && d !== 'M0,0' && (fill !== 'none' || stroke !== 'none')) {
                const newPath = path.cloneNode(true) as SVGPathElement;
                chartGroup.appendChild(newPath);
              }
            });

            // Add circles và lines
            circles.forEach(circle => {
              const newCircle = circle.cloneNode(true) as SVGCircleElement;
              chartGroup.appendChild(newCircle);
            });

            lines.forEach(line => {
              const newLine = line.cloneNode(true) as SVGLineElement;
              chartGroup.appendChild(newLine);
            });

            if (chartGroup.children.length > 0) {
              combinedSvg.appendChild(chartGroup);
            }
          }
        } catch (error) {
          console.warn('Could not process chart SVG:', error);
        }
      });

      // Step 5: Add metadata
      const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      metadata.textContent = `Customer Analytics Dashboard - ${new Date().toLocaleDateString('vi-VN')}`;
      combinedSvg.appendChild(metadata);

      // Step 6: Serialize and download
      const svgString = new XMLSerializer().serializeToString(combinedSvg);
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      this.downloadBlob(blob, `${filename}.svg`);

      toast.success('✅ Xuất Hybrid SVG tổng hợp thành công! Layout chính xác + Vector charts.', { id: loadingToast });

    } catch (error) {
      console.error('Export all charts to Hybrid SVG error:', error);
      toast.error('❌ Lỗi khi xuất Hybrid SVG tổng hợp');
      throw error;
    }
  }

  /**
   * Export tất cả charts thành 1 file PDF thực sự
   */
  private async exportAllChartsToPDF(chartElements: NodeListOf<Element>, filename: string): Promise<void> {
    try {
      // Dynamic import jsPDF
      const { jsPDF } = await import('jspdf');
      const html2canvas = await this.loadHtml2Canvas();
      
      // Tạo PDF document - A4 landscape để fit charts tốt hơn
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - (margin * 2);
      const contentHeight = pageHeight - (margin * 2);

      // Create title page as image để support Vietnamese
      const titleCanvas = document.createElement('canvas');
      const titleCtx = titleCanvas.getContext('2d');
      
      if (titleCtx) {
        titleCanvas.width = 800;
        titleCanvas.height = 600;
        
        // Background
        titleCtx.fillStyle = '#ffffff';
        titleCtx.fillRect(0, 0, titleCanvas.width, titleCanvas.height);
        
        // Main title
        titleCtx.fillStyle = '#1f2937';
        titleCtx.font = 'bold 36px system-ui, -apple-system, sans-serif';
        titleCtx.textAlign = 'center';
        titleCtx.fillText('Báo cáo Phân tích Khách hàng', titleCanvas.width / 2, 250);
        
        // Date and time
        const currentDate = new Date();
        const dateStr = `${currentDate.getDate()}/${currentDate.getMonth() + 1}/${currentDate.getFullYear()}`;
        const timeStr = `${currentDate.getHours()}:${currentDate.getMinutes().toString().padStart(2, '0')}`;
        titleCtx.font = '20px system-ui, -apple-system, sans-serif';
        titleCtx.fillText(`Tạo lúc: ${dateStr} ${timeStr}`, titleCanvas.width / 2, 320);
        
        // Chart count
        titleCtx.font = '16px system-ui, -apple-system, sans-serif';
        titleCtx.fillText(`Tổng số biểu đồ: ${chartElements.length}`, titleCanvas.width / 2, 360);
        
        // Subtitle
        titleCtx.font = '18px system-ui, -apple-system, sans-serif';
        titleCtx.fillText('Hệ thống thương mại điện tử', titleCanvas.width / 2, 400);
        
        // Add title page as image
        const titleImgData = titleCanvas.toDataURL('image/jpeg', 0.9);
        pdf.addImage(titleImgData, 'JPEG', 0, 0, pageWidth, pageHeight);
      }
      
      let currentPage = 1;

      for (let i = 0; i < chartElements.length; i++) {
        const element = chartElements[i] as HTMLElement;
        const chartTitle = element.getAttribute('data-chart-title') || `Chart ${i + 1}`;
        
        // Add new page for each chart (including first one)
        pdf.addPage();
        currentPage++;

        // Capture chart as canvas
        const canvas = await html2canvas(element, {
          scale: 1.5, // Lower scale for PDF to reduce size
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0
        });

        // Calculate image dimensions to fit page with proper title space
        const imgAspectRatio = canvas.width / canvas.height;
        const titleSpace = 35; // Space reserved for title and spacing
        const availableHeight = contentHeight - titleSpace;
        
        let imgWidth = contentWidth;
        let imgHeight = imgWidth / imgAspectRatio;

        // If too tall, scale down to fit available space
        if (imgHeight > availableHeight) {
          imgHeight = availableHeight;
          imgWidth = imgHeight * imgAspectRatio;
        }

        // Center horizontally and position below title
        const imgX = (pageWidth - imgWidth) / 2;
        const imgY = margin + titleSpace;

        // Add chart title - Remove emojis and use ASCII-safe text
        pdf.setFontSize(16);
        pdf.setFont('helvetica', 'bold');
        const titleMap: { [key: string]: string } = {
          // Analytics Dashboard Charts
          'revenue-chart': 'Doanh thu và Đơn hàng',
          'orders-chart': 'Chi tiết đơn hàng',
          'monthly-chart': 'Thống kê theo tháng',
          'status-chart': 'Phân bố trạng thái',
          'activity-heatmap': 'Hoạt động theo ngày',
          
          // Customer Analytics Charts
          'customer-ltv-table': 'Khách hàng có giá trị cao nhất (LTV)',
          'customer-segment-chart': 'Phân khúc khách hàng',
          'customer-growth-chart': 'Tăng trưởng khách hàng theo tháng',
          'purchase-frequency-chart': 'Tần suất mua hàng của khách hàng',
          'cohort-analysis-chart': 'Phân tích Cohort - Độ giữ chân khách hàng'
        };
        const displayTitle = titleMap[chartTitle] || chartTitle;
        
        // Create title as image để support Vietnamese
        const titleCanvas = document.createElement('canvas');
        const titleCtx = titleCanvas.getContext('2d');
        
        if (titleCtx) {
          titleCanvas.width = 600;
          titleCanvas.height = 60;
          
          // Background
          titleCtx.fillStyle = '#ffffff';
          titleCtx.fillRect(0, 0, titleCanvas.width, titleCanvas.height);
          
          // Title text
          titleCtx.fillStyle = '#1f2937';
          titleCtx.font = 'bold 24px system-ui, -apple-system, sans-serif';
          titleCtx.textAlign = 'center';
          titleCtx.fillText(displayTitle, titleCanvas.width / 2, 35);
          
          // Add title as image
          const titleImgData = titleCanvas.toDataURL('image/jpeg', 0.9);
          const titleImgWidth = 150; // mm
          const titleImgHeight = 15; // mm
          const titleImgX = (pageWidth - titleImgWidth) / 2;
          pdf.addImage(titleImgData, 'JPEG', titleImgX, margin, titleImgWidth, titleImgHeight);
        }

        // Add chart image
        const imgData = canvas.toDataURL('image/jpeg', 0.8); // JPEG for smaller size
        pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth, imgHeight);

        // Add page number as image để support Vietnamese
        const footerCanvas = document.createElement('canvas');
        const footerCtx = footerCanvas.getContext('2d');
        
        if (footerCtx) {
          footerCanvas.width = 400;
          footerCanvas.height = 30;
          
          // Background
          footerCtx.fillStyle = '#ffffff';
          footerCtx.fillRect(0, 0, footerCanvas.width, footerCanvas.height);
          
          // Page number (center)
          footerCtx.fillStyle = '#6b7280';
          footerCtx.font = '14px system-ui, -apple-system, sans-serif';
          footerCtx.textAlign = 'center';
          footerCtx.fillText(`Trang ${currentPage}`, footerCanvas.width / 2, 20);
          
          // Add footer as image
          const footerImgData = footerCanvas.toDataURL('image/jpeg', 0.9);
          pdf.addImage(footerImgData, 'JPEG', margin, pageHeight - 10, pageWidth - margin * 2, 8);
        }
      }

      // Save PDF
      pdf.save(`${filename}.pdf`);

    } catch (error) {
      console.error('PDF export error:', error);
      // Fallback to PNG if PDF fails
      toast.error('❌ Lỗi PDF export, chuyển sang PNG...');
      await this.exportAllChartsToPNG(chartElements, filename);
    }
  }

  /**
   * Add detailed statistics cho chart trong SVG
   */
  private addChartStatistics(
    svg: SVGElement, 
    element: HTMLElement, 
    title: string, 
    x: number, 
    y: number, 
    width: number
  ): number {
    let addedHeight = 0;
    
    // Tìm kiếm stats với nhiều selectors khác nhau
    const statsContainers = [
      element.querySelectorAll('.grid.grid-cols-1 > div'),
      element.querySelectorAll('.grid.grid-cols-2 > div'),
      element.querySelectorAll('.grid.grid-cols-3 > div'),
      element.querySelectorAll('.grid.grid-cols-4 > div'),
      element.querySelectorAll('.grid > div'),
      element.querySelectorAll('[class*="grid-cols"] > div')
    ];

    let statsElements: NodeListOf<Element> | null = null;
    
    for (const container of statsContainers) {
      if (container.length > 0) {
        statsElements = container;
        break;
      }
    }
    
    if (statsElements && statsElements.length > 0) {
      // Add statistics title
      const statsTitle = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      statsTitle.setAttribute('x', (x + 10).toString());
      statsTitle.setAttribute('y', (y + 25).toString());
      statsTitle.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      statsTitle.setAttribute('font-size', '14px');
      statsTitle.setAttribute('font-weight', 'bold');
      statsTitle.setAttribute('fill', '#374151');
      statsTitle.textContent = '📊 Thống kê chi tiết:';
      svg.appendChild(statsTitle);
      addedHeight += 35;

      // Determine number of columns
      const numStats = statsElements.length;
      const maxCols = Math.min(numStats, 4);
      const colWidth = (width - 40) / maxCols;

      let currentCol = 0;
      let currentRow = 0;

      statsElements.forEach((statEl, index) => {
        // Tìm label và value trong stat element
        const labelEl = statEl.querySelector('div:first-child') || statEl.querySelector('.text-xs, .text-sm');
        const valueEl = statEl.querySelector('div:last-child') || statEl.querySelector('.font-bold');
        
        let label = '';
        let value = '';

        if (labelEl && valueEl) {
          label = labelEl.textContent?.trim() || '';
          value = valueEl.textContent?.trim() || '';
        } else {
          // Fallback: extract từ full text
          const fullText = statEl.textContent?.trim() || '';
          const lines = fullText.split('\n').filter(line => line.trim());
          if (lines.length >= 2) {
            label = lines[0].trim();
            value = lines[lines.length - 1].trim();
          } else if (lines.length === 1) {
            // Try to split by common patterns
            const text = lines[0];
            if (text.includes(':')) {
              [label, value] = text.split(':').map(s => s.trim());
            } else {
              label = 'Giá trị';
              value = text;
            }
          }
        }

        if (label && value) {
          // Stat background với màu tương ứng
          const statRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          statRect.setAttribute('x', (x + 10 + currentCol * colWidth).toString());
          statRect.setAttribute('y', (y + addedHeight).toString());
          statRect.setAttribute('width', (colWidth - 5).toString());
          statRect.setAttribute('height', '50');
          
          // Color based on stat type
          let bgColor = '#f9fafb';
          let borderColor = '#e5e7eb';
          if (label.includes('doanh thu') || label.includes('revenue')) {
            bgColor = '#ecfdf5';
            borderColor = '#d1fae5';
          } else if (label.includes('đơn') || label.includes('order')) {
            bgColor = '#eff6ff';
            borderColor = '#dbeafe';
          } else if (label.includes('tỷ lệ') || label.includes('%')) {
            bgColor = '#faf5ff';
            borderColor = '#e9d5ff';
          }
          
          statRect.setAttribute('fill', bgColor);
          statRect.setAttribute('stroke', borderColor);
          statRect.setAttribute('stroke-width', '1');
          statRect.setAttribute('rx', '8');
          svg.appendChild(statRect);

          // Label
          const labelText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          labelText.setAttribute('x', (x + 15 + currentCol * colWidth).toString());
          labelText.setAttribute('y', (y + addedHeight + 18).toString());
          labelText.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
          labelText.setAttribute('font-size', '10px');
          labelText.setAttribute('fill', '#6b7280');
          labelText.textContent = label;
          svg.appendChild(labelText);

          // Value
          const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          valueText.setAttribute('x', (x + 15 + currentCol * colWidth).toString());
          valueText.setAttribute('y', (y + addedHeight + 38).toString());
          valueText.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
          valueText.setAttribute('font-size', '13px');
          valueText.setAttribute('font-weight', 'bold');
          valueText.setAttribute('fill', '#1f2937');
          valueText.textContent = value;
          svg.appendChild(valueText);

          currentCol++;
          if (currentCol >= maxCols) {
            currentCol = 0;
            currentRow++;
            addedHeight += 60;
          }
        }
      });

      if (currentCol > 0) {
        addedHeight += 60; // Last row
      }
    } else {
      // Nếu không tìm thấy stats, thêm placeholder
      const noStatsText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      noStatsText.setAttribute('x', (x + 10).toString());
      noStatsText.setAttribute('y', (y + 25).toString());
      noStatsText.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      noStatsText.setAttribute('font-size', '12px');
      noStatsText.setAttribute('fill', '#9ca3af');
      noStatsText.textContent = '📊 Dữ liệu thống kê có sẵn trên biểu đồ';
      svg.appendChild(noStatsText);
      addedHeight += 30;
    }

    return addedHeight + 20;
  }

  /**
   * Add ActivityHeatmap visualization to SVG
   */
  private addActivityHeatmapToSVG(
    svg: SVGElement,
    element: HTMLElement,
    title: string,
    x: number,
    y: number,
    width: number,
    height: number
  ): number {
    // Create a visual representation of the heatmap
    const heatmapRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    heatmapRect.setAttribute('x', x.toString());
    heatmapRect.setAttribute('y', y.toString());
    heatmapRect.setAttribute('width', width.toString());
    heatmapRect.setAttribute('height', Math.min(height, 200).toString());
    heatmapRect.setAttribute('fill', '#f9fafb');
    heatmapRect.setAttribute('stroke', '#e5e7eb');
    heatmapRect.setAttribute('stroke-width', '1');
    heatmapRect.setAttribute('rx', '8');
    svg.appendChild(heatmapRect);

    // Add heatmap description
    const heatmapDesc = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    heatmapDesc.setAttribute('x', (x + width / 2).toString());
    heatmapDesc.setAttribute('y', (y + 30).toString());
    heatmapDesc.setAttribute('text-anchor', 'middle');
    heatmapDesc.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
    heatmapDesc.setAttribute('font-size', '14px');
    heatmapDesc.setAttribute('fill', '#6b7280');
    heatmapDesc.textContent = '🔥 Hoạt động theo ngày - 30 ngày qua';
    svg.appendChild(heatmapDesc);

    // Add simple grid visualization
    const cellSize = 12;
    const gridCols = 7; // Days of week
    const gridRows = 5; // Weeks
    const gridStartX = x + (width - gridCols * cellSize * 1.2) / 2;
    const gridStartY = y + 60;

    // Week labels
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    days.forEach((day, index) => {
      const dayLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      dayLabel.setAttribute('x', (gridStartX + index * cellSize * 1.2 + cellSize / 2).toString());
      dayLabel.setAttribute('y', (gridStartY - 5).toString());
      dayLabel.setAttribute('text-anchor', 'middle');
      dayLabel.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      dayLabel.setAttribute('font-size', '9px');
      dayLabel.setAttribute('fill', '#6b7280');
      dayLabel.textContent = day;
      svg.appendChild(dayLabel);
    });

    // Grid cells với random colors để minh họa
    for (let week = 0; week < gridRows; week++) {
      for (let day = 0; day < gridCols; day++) {
        const intensity = Math.random(); // Simulate activity
        const cellColor = intensity > 0.7 ? '#10b981' : 
                         intensity > 0.4 ? '#34d399' :
                         intensity > 0.2 ? '#86efac' : '#e5e7eb';

        const cell = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        cell.setAttribute('x', (gridStartX + day * cellSize * 1.2).toString());
        cell.setAttribute('y', (gridStartY + week * cellSize * 1.2).toString());
        cell.setAttribute('width', cellSize.toString());
        cell.setAttribute('height', cellSize.toString());
        cell.setAttribute('fill', cellColor);
        cell.setAttribute('stroke', '#ffffff');
        cell.setAttribute('stroke-width', '1');
        cell.setAttribute('rx', '2');
        svg.appendChild(cell);
      }
    }

    // Legend
    const legendY = gridStartY + gridRows * cellSize * 1.2 + 20;
    const legendColors = ['#e5e7eb', '#86efac', '#34d399', '#10b981'];
    const legendLabels = ['Ít', '', '', 'Nhiều'];
    
    const legendLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendLabel.setAttribute('x', gridStartX.toString());
    legendLabel.setAttribute('y', (legendY - 5).toString());
    legendLabel.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
    legendLabel.setAttribute('font-size', '9px');
    legendLabel.setAttribute('fill', '#6b7280');
    legendLabel.textContent = 'Ít hoạt động';
    svg.appendChild(legendLabel);

    legendColors.forEach((color, index) => {
      const legendRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      legendRect.setAttribute('x', (gridStartX + 70 + index * 15).toString());
      legendRect.setAttribute('y', (legendY - 10).toString());
      legendRect.setAttribute('width', '10');
      legendRect.setAttribute('height', '10');
      legendRect.setAttribute('fill', color);
      legendRect.setAttribute('stroke', '#ffffff');
      legendRect.setAttribute('stroke-width', '1');
      legendRect.setAttribute('rx', '2');
      svg.appendChild(legendRect);
    });

    const legendLabelEnd = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legendLabelEnd.setAttribute('x', (gridStartX + 70 + legendColors.length * 15 + 10).toString());
    legendLabelEnd.setAttribute('y', (legendY - 5).toString());
    legendLabelEnd.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
    legendLabelEnd.setAttribute('font-size', '9px');
    legendLabelEnd.setAttribute('fill', '#6b7280');
    legendLabelEnd.textContent = 'Nhiều hoạt động';
    svg.appendChild(legendLabelEnd);

    return Math.min(height, 200);
  }

  /**
   * Helper: Delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const exportService = new ExportService();
export default exportService;