'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAddAddress } from '@/api/address/use-add-address';
import { useGetDistrictByProvinceId } from '@/api/ghn/use-get-district';
import { useGetAllProvinces } from '@/api/ghn/use-get-provinces';
import { useGetWardsByDistrictId } from '@/api/ghn/use-get-wards';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useIsMobile } from '@/hooks/use-mobile';

// Schema cho form, sử dụng to_province_id để quản lý dropdown
const adjustedAddressInputSchema = z.object({
  to_name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
  to_phone: z
    .string()
    .regex(/^\d+$/, 'Số điện thoại chỉ chứa chữ số')
    .min(9, 'Số điện thoại phải có ít nhất 9 số'),
  to_address: z.string().min(5, 'Địa chỉ quá ngắn'),
  to_province_id: z.number().min(1, 'Vui lòng chọn tỉnh/thành phố'),
  to_district_id: z.number().min(1, 'Vui lòng chọn quận/huyện'),
  to_ward_code: z.number().min(1, 'Vui lòng chọn phường/xã'),
});

export function AddAddressDialog() {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const { mutateAsync: addAddress } = useAddAddress();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<z.infer<typeof adjustedAddressInputSchema>>({
    resolver: zodResolver(adjustedAddressInputSchema),
    defaultValues: {
      to_name: '',
      to_phone: '',
      to_address: '',
      to_province_id: undefined,
      to_district_id: undefined,
      to_ward_code: undefined,
    },
  });

  const provinceId = watch('to_province_id');
  const districtId = watch('to_district_id');

  // Fetch provinces
  const { data: provincesData, isLoading: provincesLoading, error: provincesError } = useGetAllProvinces();
  const provinces = provincesData?.data ?? [];

  // Fetch districts dựa trên provinceId
  const { data: districtsData, isLoading: districtsLoading, error: districtsError } = useGetDistrictByProvinceId({
    variables: { provinceId: provinceId! },
    enabled: !!provinceId,
  });
  const districts = districtsData?.data ?? [];

  // Fetch wards dựa trên districtId
  const { data: wardsData, isLoading: wardsLoading, error: wardsError } = useGetWardsByDistrictId({
    variables: { districtId: districtId! },
    enabled: !!districtId,
  });
  const wards = wardsData?.data ?? [];

  // Reset district và ward khi province thay đổi
  useEffect(() => {
    if (provinceId) {
      setValue('to_district_id', undefined);
      setValue('to_ward_code', undefined);
    }
  }, [provinceId, setValue]);

  // Reset ward khi district thay đổi
  useEffect(() => {
    if (districtId) {
      setValue('to_ward_code', undefined);
    }
  }, [districtId, setValue]);

  // Xử lý lỗi fetch API
  useEffect(() => {
    if (provincesError) {
      toast('Lỗi', {
        description: 'Không thể tải danh sách tỉnh/thành phố.',
      });
    }
    if (districtsError) {
      toast('Lỗi', {
        description: 'Không thể tải danh sách quận/huyện.',
      });
    }
    if (wardsError) {
      toast('Lỗi', {
        description: 'Không thể tải danh sách phường/xã.',
      });
    }
  }, [provincesError, districtsError, wardsError]);

  const onSubmit = async (data: z.infer<typeof adjustedAddressInputSchema>) => {
    try {
      // Ánh xạ to_province_id sang to_province_name để khớp với addressInputSchema
      const province = provinces.find(p => p.ProvinceID === data.to_province_id);
      if (!province) {
        throw new Error('Tỉnh/thành phố không hợp lệ');
      }

      // Tạo payload khớp với addressInputSchema
      const payload = {
        to_name: data.to_name,
        to_phone: data.to_phone,
        to_address: data.to_address,
        to_ward_code: String(data.to_ward_code),
        to_district_id: data.to_district_id,
        to_province_name: province.ProvinceName,
      };

      console.log('🚀 Gửi request thêm địa chỉ:', payload);
      await addAddress(payload);

      toast.success('Thêm địa chỉ thành công.');
      await queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setOpen(false);
      reset();
    } catch (err) {
      console.error('❌ Lỗi khi thêm địa chỉ:', err);
      toast.error('Không thể thêm địa chỉ. Vui lòng thử lại.');
    }
  };

  const FormUI = (
    <form
      onSubmit={handleSubmit(onSubmit, (errors) => {
        console.log('❌ Validation errors:', errors);
      })}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="to_name"
          label="Họ tên"
          placeholder="Jane Smith"
          register={register}
          error={errors.to_name?.message}
        />
        <FormField
          id="to_phone"
          label="Số điện thoại"
          placeholder="9876543210"
          register={register}
          error={errors.to_phone?.message}
        />
      </div>

      <FormField
        id="to_address"
        label="Địa chỉ"
        placeholder="123 Pine St"
        register={register}
        error={errors.to_address?.message}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="to_province_id">Tỉnh/Thành phố</Label>
          <Select
            value={provinceId?.toString()}
            onValueChange={value => setValue('to_province_id', Number(value))}
            disabled={provincesLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn tỉnh/thành phố" />
            </SelectTrigger>
            <SelectContent>
              {provinces.map(province => (
                <SelectItem key={province.ProvinceID} value={province.ProvinceID.toString()}>
                  {province.ProvinceName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(errors.to_province_id?.message || provincesError) && (
            <p className="text-sm text-red-500">{errors.to_province_id?.message || 'Lỗi tải tỉnh/thành phố'}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="to_district_id">Quận/Huyện</Label>
          <Select
            value={districtId?.toString()}
            onValueChange={value => setValue('to_district_id', Number(value))}
            disabled={districtsLoading || !provinceId}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn quận/huyện" />
            </SelectTrigger>
            <SelectContent>
              {districts.map(district => (
                <SelectItem key={district.DistrictID} value={district.DistrictID.toString()}>
                  {district.DistrictName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(errors.to_district_id?.message || districtsError) && (
            <p className="text-sm text-red-500">{errors.to_district_id?.message || 'Lỗi tải quận/huyện'}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="to_ward_code">Phường/Xã</Label>
        <Select
          value={watch('to_ward_code')?.toString()}
          onValueChange={value => setValue('to_ward_code', Number(value))}
          disabled={wardsLoading || !districtId}
        >
          <SelectTrigger>
            <SelectValue placeholder="Chọn phường/xã" />
          </SelectTrigger>
          <SelectContent>
            {wards.map(ward => (
              <SelectItem key={ward.WardCode} value={ward.WardCode.toString()}>
                {ward.WardName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(errors.to_ward_code?.message || wardsError) && (
          <p className="text-sm text-red-500">{errors.to_ward_code?.message || 'Lỗi tải phường/xã'}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Hủy
        </Button>
        <Button type="submit">Lưu</Button>
      </div>
    </form>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button>Thêm địa chỉ mới</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Thêm địa chỉ mới</DrawerTitle>
            <DrawerDescription>Nhập thông tin chi tiết cho địa chỉ giao hàng.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">{FormUI}</div>
          <DrawerFooter />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Thêm địa chỉ mới</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm địa chỉ mới</DialogTitle>
          <DialogDescription>Nhập thông tin chi tiết cho địa chỉ giao hàng.</DialogDescription>
        </DialogHeader>
        {FormUI}
        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}

type FormFieldProps = {
  id: string;
  label: string;
  placeholder?: string;
  register: any;
  error?: string;
};

function FormField({ id, label, placeholder, register, error }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} placeholder={placeholder} {...register(id)} />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
