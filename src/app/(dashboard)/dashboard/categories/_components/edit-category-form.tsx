/* eslint-disable no-console */
'use client';

import type { Category } from '@/api/schemas/category/category.schema';
import type { UpdateCategory } from '@/api/schemas/category/update-category.schema';
import {
  zodResolver,
} from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { isEqual } from 'lodash';
import React, { useMemo } from 'react';
import {
  useForm,
} from 'react-hook-form';
import {
  toast,
} from 'sonner';
import { useCategories } from '@/api/category/use-categories';
import { useUpdateCategory } from '@/api/category/use-update';
import { updateCategorySchema } from '@/api/schemas/category/update-category.schema';
import {
  Button,
} from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Input,
} from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { flattenCategories } from './category-table';

type EditCategoryFormProps = {
  item: Category;
  categories: Category[];
  onOpenChangeAction: (open: boolean) => void;
};

export function EditCategoryForm({ item, onOpenChangeAction }: EditCategoryFormProps) {
  const { mutateAsync: updateCategory } = useUpdateCategory();
  const queryClient = useQueryClient();
  const { data } = useCategories();

  const categories = flattenCategories(data?.data.data ? data.data.data : []);

  const defaultValues = useMemo<UpdateCategory>(() => ({
    name: item.name,
    description: item.description,
    seo_description: item.seo_description,
    seo_title: item.seo_title,
  }), [item]);

  const form = useForm<UpdateCategory>({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      name: item.name,
      description: item.description,
      seo_description: item.seo_description,
      seo_title: item.seo_title,
    },
  });

  const values = form.watch();

  const isUnchanged = useMemo(() => isEqual(values, defaultValues), [values, defaultValues]);

  async function onSubmit(values: UpdateCategory) {
    try {
      console.log(values, item.id);
      await updateCategory({ id: item.id, data: values });
      toast.success('Update brand info success');
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      onOpenChangeAction(false);
    } catch (error) {
      console.error('Form submission error', error);
      toast.error(error.response.data.message ?? 'Failed to submit the form. Please try again.');
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên danh mục</FormLabel>
              <FormControl>
                <Input
                  placeholder="Tên danh mục"
                  type=""
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mô tả danh mục</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Nhập mô tả danh mục"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>Thông tin này sẽ hiển thị công khai.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="seo_title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tiêu đề SEO</FormLabel>
              <FormControl>
                <Input
                  placeholder="Nhập tiêu đề SEO cho danh mục"
                  type=""
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="seo_description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mô tả SEO</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Nhập mô tả SEO cho danh mục"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="parent_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Chọn danh mục cha</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={item.id}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Bạn có thể quản lý trong phần cài đặt danh mục.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChangeAction(false)}>Hủy</Button>
          <Button type="submit" disabled={isUnchanged}>
            Cập nhật
          </Button>
        </div>
      </form>
    </Form>
  );
}
