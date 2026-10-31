import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z
    .string({ required_error: 'Họ và tên là bắt buộc' })
    .min(2, 'Họ và tên phải có tối thiểu 2 ký tự')
    .max(100, 'Họ và tên không quá 100 ký tự'),
  email: z
    .string({ required_error: 'Email là bắt buộc' })
    .email('Định dạng email không hợp lệ'),
  password: z
    .string({ required_error: 'Mật khẩu là bắt buộc' })
    .min(6, 'Mật khẩu phải có tối thiểu 6 ký tự')
    .max(50, 'Mật khẩu không quá 50 ký tự')
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email là bắt buộc' })
    .email('Định dạng email không hợp lệ'),
  password: z
    .string({ required_error: 'Mật khẩu là bắt buộc' })
    .min(1, 'Mật khẩu không được để trống')
});

