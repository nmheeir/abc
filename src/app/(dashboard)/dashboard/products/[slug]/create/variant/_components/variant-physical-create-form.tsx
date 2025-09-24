'use client';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CloudUpload, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreatePhysicalVariant } from '@/api/product-variant/use-variant-new-physical';
import { Button } from '@/components/ui/button';
import { FileInput, FileUploader, FileUploaderContent } from '@/components/ui/file-upload';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  color: z.enum(['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White', 'Gray', 'Pink', 'Purple', 'Orange'], {
    message: 'Vui lòng chọn một màu hợp lệ',
  }),
  discount: z.coerce.number().min(0, 'Giảm giá không được nhỏ hơn 0').max(100, 'Giảm giá không được vượt quá 100'),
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
    .min(1, 'Vui lòng chọn ít nhất 1 ảnh cho gallery')
    .max(3, 'Gallery images tối đa 3 ảnh')
    .refine(
      (files) => {
        const allowedTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
        return files.every(file => allowedTypes.includes(file.type));
      },
      'Chỉ chấp nhận file SVG, PNG, JPG, GIF',
    ),
  other_attributes: z.record(z.string(), z.string()).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function VariantCreatePhysicalForm({productId} : {productId: string}) {
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [galleryImagesFiles, setGalleryImagesFiles] = useState<File[]>([]);
  const [previewMainImage, setPreviewMainImage] = useState<string | null>(null);
  const [previewGalleryImages, setPreviewGalleryImages] = useState<string[]>([]);
  const [otherAttributes, setOtherAttributes] = useState<{ key: string; value: string }[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variant_name: '',
      sku: '',
      price: 0,
      cost_price: 0,
      quantity: 0,
      color: 'Red',
      discount: 0,
      main_image: null as unknown as File,
      gallery_images: [],
      other_attributes: {},
    },
  });

  const { mutate, isPending } = useCreatePhysicalVariant({
    onSuccess: () => {
      toast.success('Tạo biến thể vật lý thành công!');
      form.reset();
      setMainImageFile(null);
      setGalleryImagesFiles([]);
      setPreviewMainImage(null);
      setPreviewGalleryImages([]);
      setOtherAttributes([]);
    },
    onError: (error) => {
      toast.error(`Lỗi: Tạo biến thể vật lý thất bại - ${error.message || 'Vui lòng thử lại'}`);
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
    if (files.length > 5) {
      return;
    }
    setGalleryImagesFiles(files);
    const previews = files.map(file => URL.createObjectURL(file));
    setPreviewGalleryImages(previews);
    form.setValue('gallery_images', files);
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
      color: values.color,
      discount: values.discount,
      main_image: values.main_image,
      gallery_images: values.gallery_images,
      other_attributes: values.other_attributes || {},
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
        {/* Section 1: Variant Name và SKU */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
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
        </div>

        {/* Section 2: Price, Cost Price, Quantity */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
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
        </div>

        {/* Section 3: Color và Discount */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Màu sắc</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Chọn màu" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White', 'Gray', 'Pink', 'Purple', 'Orange'].map(
                          color => (
                            <SelectItem key={color} value={color}>
                              {color}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="discount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Giảm giá (%)</FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập phần trăm giảm giá" type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Section 4: Other Attributes */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
          <FormItem>
            <FormLabel>Thuộc tính khác</FormLabel>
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
        </div>

        {/* Section 5: Main Image */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
          <FormField
            control={form.control}
            name="main_image"
            render={() => (
              <FormItem>
                <FormLabel>Ảnh chính</FormLabel>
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
                            <span className="font-semibold">Nhấn để tải lên</span> hoặc kéo thả tệp vào đây
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Hỗ trợ SVG, PNG, JPG hoặc GIF</p>
                        </div>
                      </FileInput>

                    )}
                    <FileUploaderContent>
                      {previewMainImage && (
                        <div className="flex flex-col items-center space-y-2">
                          <img
                            src={previewMainImage}
                            alt="Preview"
                            className="max-h-48 max-w-48 rounded object-cover mx-auto"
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
        </div>

        {/* Section 6: Gallery Images */}
        <div className="rounded-lg border bg-card text-card-foreground bg-card p-4 shadow-sm">
          <FormField
            control={form.control}
            name="gallery_images"
            render={() => (
              <FormItem>
                <FormLabel>Hình ảnh trong bộ sưu tập</FormLabel>
                <FormControl>
                  <FileUploader
                    value={galleryImagesFiles}
                    onValueChange={handleGalleryImagesChange}
                    dropzoneOptions={dropZoneConfigGallery}
                    className="relative rounded-lg bg-background p-2"
                  >
                    {galleryImagesFiles.length < 5 && (
                      <FileInput id="galleryInput">
                        <div className="flex w-full flex-col items-center justify-center p-8">
                          <CloudUpload className="h-10 w-10 text-gray-500" />
                          <p className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                            <span className="font-semibold">Nhấn để tải lên</span> hoặc kéo thả tệp vào đây
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Hỗ trợ SVG, PNG, JPG hoặc GIF (tối đa 3 ảnh)</p>
                        </div>
                      </FileInput>
                    )}
                  <FileUploaderContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {previewGalleryImages.map((preview, i) => (
                      <div key={i} className="flex flex-col items-center space-y-2">
                        <img
                          src={preview}
                          alt={`Preview ${i}`}
                          className="max-h-40 max-w-40 rounded object-cover mx-auto"
                        />
                        <Button
                          type="button"
                          variant="destructive"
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
        </div>

        <Button type="submit" disabled={isPending} 
        className="w-full md:w-auto"
        >
          {isPending ? 'Đang gửi...' : 'Gửi'}
        </Button>
      </form>
    </Form>
  );
}
