'use client';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CloudUpload, Paperclip, Plus, Trash2, X } from 'lucide-react';
import Papa from 'papaparse';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useVariantNewDigital } from '@/api/product-variant/use-variant-new-digital';
import { Button } from '@/components/ui/button';
import { FileInput, FileUploader, FileUploaderContent, FileUploaderItem } from '@/components/ui/file-upload';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const formSchema = z.object({
  variant_name: z
    .string()
    .min(1, 'Tên biến thể là bắt buộc')
    .max(100, 'Tên biến thể không được vượt quá 100 ký tự')
    .regex(/^[\w\s\-]+$/, 'Tên biến thể chỉ cho phép chữ cái, số, khoảng trắng, dấu gạch ngang và gạch dưới'),
  sku: z
    .string()
    .min(1, 'SKU là bắt buộc')
    .max(50, 'SKU không được vượt quá 50 ký tự')
    .regex(/^[\w\-]+$/, 'SKU chỉ cho phép chữ cái, số, dấu gạch ngang và gạch dưới'),
  price: z.coerce.number().min(1, 'Giá phải lớn hơn 0'),
  cost_price: z.coerce.number().min(1, 'Cost price phải lớn hơn 0'),
  quantity: z.coerce.number().min(0, 'Số lượng phải lớn hơn hoặc bằng 0'),
  main_image: z
    .instanceof(File, { message: 'Ảnh chính là bắt buộc' })
    .refine(
      (file) => {
        const allowedTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
        return allowedTypes.includes(file.type);
      },
      { message: 'Chỉ chấp nhận file SVG, PNG, JPG, GIF' },
    ),
  gallery_images: z
    .array(z.instanceof(File))
    .min(0)
    .max(3, 'Gallery images tối đa 3 ảnh')
    .refine(
      (files) => {
        const allowedTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
        return files.every(file => allowedTypes.includes(file.type));
      },
      'Chỉ chấp nhận file SVG, PNG, JPG, GIF',
    ),
  digital_key_csv: z
    .instanceof(File, { message: 'File CSV là bắt buộc' })
    .refine(file => file.name.endsWith('.csv'), {
      message: 'Chỉ chấp nhận file .csv',
    }),
  other_attributes: z.record(z.string(), z.string()).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function VariantCreateDigitalForm({productId} : {productId: string}) {
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [galleryImagesFiles, setGalleryImagesFiles] = useState<File[]>([]);
  const [digitalKeyCsvFile, setDigitalKeyCsvFile] = useState<File | null>(null);
  const [otherAttributes, setOtherAttributes] = useState<{ key: string; value: string }[]>([]);
  const [previewMainImage, setPreviewMainImage] = useState<string | null>(null);
  const [previewGalleryImages, setPreviewGalleryImages] = useState<string[]>([]);
  const [csvData, setCsvData] = useState<{ headers: string[]; rows: string[][] } | null>(null);

  const { mutate, isPending } = useVariantNewDigital({
    onSuccess: () => {
      toast.success('Tạo biến thể thành công!');
      form.reset();
      setMainImageFile(null);
      setGalleryImagesFiles([]);
      setDigitalKeyCsvFile(null);
      setPreviewMainImage(null);
      setPreviewGalleryImages([]);
      setOtherAttributes([]);
      setCsvData(null);
    },
    onError: (error) => {
      toast.error(`Lỗi: ${error.message || 'Tạo biến thể thất bại'}`);
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variant_name: '',
      sku: '',
      price: 0,
      cost_price: 0,
      quantity: 0,
      main_image: null as unknown as File,
      gallery_images: [],
      digital_key_csv: null as unknown as File,
      other_attributes: {},
    },
  });

  const handleMainImageChange = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setMainImageFile(file);
      setPreviewMainImage(URL.createObjectURL(file));
      form.setValue('main_image', file);
    }
  };

  const handleGalleryImagesChange = (files: File[]) => {
    if (files.length > 3) {
      return;
    }
    setGalleryImagesFiles(files);
    const previews = files.map(file => URL.createObjectURL(file));
    setPreviewGalleryImages(previews);
    form.setValue('gallery_images', files);
  };

  const handleDigitalKeyCsvChange = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setDigitalKeyCsvFile(file);
      form.setValue('digital_key_csv', file);

      // Parse CSV
      Papa.parse(file, {
        complete: (result) => {
          const data = result.data as string[][];
          const headers = data[0] || [];
          const rows = data.slice(1).filter(row => row.some(cell => cell.trim() !== ''));
          setCsvData({ headers, rows });
        },
        header: false,
        skipEmptyLines: true,
      });
    }
  };

  const addOtherAttribute = () => {
    setOtherAttributes([...otherAttributes, { key: '', value: '' }]);
  };

  const removeOtherAttribute = (index: number) => {
    const updated = otherAttributes.filter((_, i) => i !== index);
    setOtherAttributes(updated);
    const obj = updated.reduce((acc, attr) => ({ ...acc, [attr.key]: attr.value }), {});
    form.setValue('other_attributes', obj);
  };

  const updateOtherAttribute = (index: number, key: string, value: string) => {
    const updated = otherAttributes.map((attr, i) => (i === index ? { key, value } : attr));
    setOtherAttributes(updated);
    const obj = updated.reduce((acc, attr) => ({ ...acc, [attr.key]: attr.value }), {});
    form.setValue('other_attributes', obj);
  };

  const onSubmit: SubmitHandler<FormData> = (values) => {
    const variables = {
      product_id: productId,
      variant_name: values.variant_name,
      sku: values.sku,
      price: values.price,
      cost_price: values.cost_price,
      quantity: values.quantity,
      other_attributes: values.other_attributes || {},
      main_image: values.main_image,
      gallery_images: values.gallery_images,
      digital_key_csv: values.digital_key_csv,
    };
    mutate(variables);
  };

  const dropZoneConfigImage = {
    maxFiles: 1,
    maxSize: 1024 * 1024 * 4,
    multiple: false,
    accept: { 'image/*': ['.svg', '.png', '.jpg', '.jpeg', '.gif'] },
  };

  const dropZoneConfigGallery = {
    maxFiles: 3,
    maxSize: 1024 * 1024 * 4,
    multiple: true,
    accept: { 'image/*': ['.svg', '.png', '.jpg', '.jpeg', '.gif'] },
  };

  const dropZoneConfigCsv = {
    maxFiles: 1,
    maxSize: 1024 * 1024 * 4,
    multiple: false,
    accept: { 'text/csv': ['.csv'] },
  };

  // Cleanup URLs để tránh memory leak
  useEffect(() => {
    return () => {
      if (previewMainImage) {
        URL.revokeObjectURL(previewMainImage);
      }
      previewGalleryImages.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previewMainImage, previewGalleryImages]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-3xl space-y-6 py-10">
        {/* Text và Number Fields - 2 cột trên desktop */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="variant_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên biến thể</FormLabel>
                <FormControl>
                  <Input placeholder="Nhập tên biến thể" type="text" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SKU</FormLabel>
                <FormControl>
                  <Input placeholder="Nhập SKU" type="text" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Giá</FormLabel>
                <FormControl>
                  <Input placeholder="Nhập giá" type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cost_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cost price</FormLabel>
                <FormControl>
                  <Input placeholder="Nhập cost price" type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số lượng</FormLabel>
                <FormControl>
                  <Input placeholder="Nhập số lượng" type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Other Attributes */}
        <FormItem>
          <FormLabel>Other Attributes</FormLabel>
          <div className="space-y-2">
            {otherAttributes.map((attr, index) => (
              <div key={index} className="flex items-end space-x-2">
                <Input
                  placeholder="Key"
                  value={attr.key}
                  onChange={e => updateOtherAttribute(index, e.target.value, attr.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="Value"
                  value={attr.value}
                  onChange={e => updateOtherAttribute(index, attr.key, e.target.value)}
                  className="flex-1"
                />
                <Button type="button" variant="destructive" size="sm" onClick={() => removeOtherAttribute(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addOtherAttribute}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm thuộc tính
            </Button>
          </div>
          <FormMessage>{form.formState.errors.other_attributes?.message}</FormMessage>
        </FormItem>

        {/* Main Image */}
        <FormField
          control={form.control}
          name="main_image"
          render={() => (
            <FormItem>
              <FormLabel>Chọn ảnh chính</FormLabel>
              <FormControl>
                <FileUploader
                  value={mainImageFile ? [mainImageFile] : []}
                  onValueChange={handleMainImageChange}
                  dropzoneOptions={dropZoneConfigImage}
                  className="relative rounded-lg bg-background p-2"
                >
                  {!mainImageFile && (
                    <FileInput id="mainImageInput">
                      <div className="flex w-full flex-col items-center justify-center p-8">
                        <CloudUpload className="h-10 w-10 text-gray-500" />
                        <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-semibold">Click to upload</span>
                          {' '}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">SVG, PNG, JPG or GIF</p>
                      </div>
                    </FileInput>
                  )}
                  <FileUploaderContent className="flex justify-center">
                    {previewMainImage && (
                      <div className="flex flex-col items-center space-y-2">
                        <img
                          src={previewMainImage}
                          alt="Preview"
                          className="max-h-64 max-w-64 rounded object-cover" // tăng kích thước
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setMainImageFile(null);
                            setPreviewMainImage(null);
                            form.setValue('main_image', null as any);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </FileUploaderContent>
                </FileUploader>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Gallery Images */}
        <FormField
          control={form.control}
          name="gallery_images"
          render={() => (
            <FormItem>
              <FormLabel>Gallery Images</FormLabel>
              <FormControl>
                <FileUploader
                  value={galleryImagesFiles}
                  onValueChange={handleGalleryImagesChange}
                  dropzoneOptions={dropZoneConfigGallery}
                  className="relative rounded-lg bg-background p-2"
                >
                  {galleryImagesFiles.length < 3 && (
                    <FileInput id="galleryInput">
                      <div className="flex w-full flex-col items-center justify-center p-8">
                        <CloudUpload className="h-10 w-10 text-gray-500" />
                        <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-semibold">Click to upload</span>
                          {' '}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">SVG, PNG, JPG or GIF (tối đa 3)</p>
                      </div>
                    </FileInput>
                  )}
                  <FileUploaderContent className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {previewGalleryImages.map((preview, i) => (
                      <div key={i} className="flex flex-col items-center space-y-2">
                        <img
                          src={preview}
                          alt={`Preview ${i}`}
                          className="max-h-40 max-w-full rounded object-cover"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newFiles = galleryImagesFiles.filter((_, index) => index !== i);
                            const newPreviews = previewGalleryImages.filter((_, index) => index !== i);
                            setGalleryImagesFiles(newFiles);
                            setPreviewGalleryImages(newPreviews);
                            form.setValue('gallery_images', newFiles);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </FileUploaderContent>

                </FileUploader>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Digital Key CSV */}
        <FormField
          control={form.control}
          name="digital_key_csv"
          render={() => (
            <FormItem>
              <FormLabel>File CSV Key</FormLabel>
              <FormControl>
                <FileUploader
                  value={digitalKeyCsvFile ? [digitalKeyCsvFile] : []}
                  onValueChange={handleDigitalKeyCsvChange}
                  dropzoneOptions={dropZoneConfigCsv}
                  className="relative rounded-lg bg-background p-2"
                >
                  {!digitalKeyCsvFile && (
                    <FileInput id="csvInput">
                      <div className="flex w-full flex-col items-center justify-center p-8">
                        <CloudUpload className="h-10 w-10 text-gray-500" />
                        <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-semibold">Click to upload</span>
                          {' '}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Chỉ chấp nhận file .csv
                        </p>
                      </div>
                    </FileInput>
                  )}
                  <FileUploaderContent>
                    {digitalKeyCsvFile && (
                      <div className="space-y-4">
                        <FileUploaderItem>
                          <Paperclip className="h-4 w-4 stroke-current" />
                          <span>{digitalKeyCsvFile.name}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                              setDigitalKeyCsvFile(null);
                              setCsvData(null);
                              form.setValue('digital_key_csv', null as any);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </FileUploaderItem>

                        {csvData && (
                          <div className="max-h-64 overflow-auto rounded-md border">
                            <table className="w-full table-auto border-collapse">
                              <thead>
                                <tr className="bg-gray-100">
                                  {csvData.headers.map((header, i) => (
                                    <th
                                      key={i}
                                      className="border px-4 py-2 text-left text-sm font-medium"
                                    >
                                      {header || `Cột ${i + 1}`}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {csvData.rows.map((row, i) => (
                                  <tr key={i} className="border-t">
                                    {row.map((cell, j) => (
                                      <td key={j} className="border px-4 py-2 text-sm">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </FileUploaderContent>
                </FileUploader>

              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending} className="w-full md:w-auto">
          {isPending ? 'Đang gửi...' : 'Gửi'}
        </Button>
      </form>
    </Form>
  );
}
