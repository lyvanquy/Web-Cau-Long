import React, { useState, useEffect, useMemo } from 'react';
import { processHtmlForEditor } from '../../utils/htmlProcessor';

// ✅ Lazy load ReactQuill to avoid SSR issues and Vite optimization problems
const ReactQuill = React.lazy(() => import('react-quill'));

// Import CSS dynamically only when component is used
if (typeof window !== 'undefined') {
  import('react-quill/dist/quill.snow.css');
}

interface SimpleRichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  height?: number;
  readonly?: boolean;
}

const SimpleRichTextEditor: React.FC<SimpleRichTextEditorProps> = ({
  value = '',
  onChange,
  placeholder = 'Nhập nội dung...',
  height = 200,
  readonly = false,
}) => {
  const [editorValue, setEditorValue] = useState(() => {
    return processHtmlForEditor(value || '');
  });

  useEffect(() => {
    const processedValue = processHtmlForEditor(value || '');
    setEditorValue(processedValue);
  }, [value]);

  const handleChange = (content: string) => {
    setEditorValue(content);
    onChange?.(content);
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image'],
      ['clean'],
    ],
  };

  const formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'list',
    'bullet',
    'link',
    'image',
  ];

  if (readonly) {
    return (
      <div
        className="ql-editor"
        dangerouslySetInnerHTML={{ __html: editorValue }}
        style={{
          minHeight: `${height}px`,
          border: '1px solid #d9d9d9',
          borderRadius: '6px',
          padding: '12px',
          backgroundColor: '#f5f5f5',
        }}
      />
    );
  }

  return (
    <div style={{ height: `${height + 42}px` }}>
      <React.Suspense fallback={
        <div style={{
          height: `${height}px`,
          border: '1px solid #d9d9d9',
          borderRadius: '6px',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999'
        }}>
          Đang tải trình soạn thảo...
        </div>
      }>
        <ReactQuill
          theme="snow"
          value={editorValue}
          onChange={handleChange}
          placeholder={placeholder}
          modules={modules}
          formats={formats}
          style={{
            height: `${height}px`,
          }}
        />
      </React.Suspense>
    </div>
  );
};

export default SimpleRichTextEditor;
