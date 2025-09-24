'use client';

import type { AxiosError } from "axios";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useVerifyActiveAccount } from "@/api/auth/use-verify-account";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Status = "idle" | "loading" | "success" | "failure";

export function VerifyActiveAccountClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mutate: verifyActiveAccount } = useVerifyActiveAccount();
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const email = searchParams.get("email");
    const code = searchParams.get("code");

    if (!email || !code) return;

    setStatus("loading");

    verifyActiveAccount(
      { email, code },
      {
        onSuccess: (res) => {
          if (res?.statusCode === 200) {
            toast.success("Xác thực tài khoản thành công 🎉");
            setStatus("success");
          } else {
            toast.error(res?.message || "Xác thực thất bại.");
            setStatus("failure");
          }
        },
        onError: (err: AxiosError<any>) => {
          console.error("Lỗi xác thực tài khoản:", err);
          toast.error(
            err.response?.data?.message ||
              "Không thể xác thực tài khoản, vui lòng thử lại."
          );
          setStatus("failure");
        },
      }
    );
  }, [searchParams, verifyActiveAccount]);

  if (status === "loading") return <VerifyLoading />;
  if (status === "success")
    return <VerifySuccess onGoSignin={() => router.push("/signin")} />;
  if (status === "failure")
    return <VerifyFailure onRetry={() => router.push("/signup")} />;
  if (status === "idle") return <div>Đang chờ xác thực tài khoản...</div>;

  return null;
}

function VerifyLoading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Card className="w-[400px] text-center shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-lg">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            Đang xác thực tài khoản...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Vui lòng chờ trong giây lát.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function VerifySuccess({ onGoSignin }: { onGoSignin: () => void }) {
  return (
    <div className="flex h-screen items-center justify-center">
      <Card className="w-[400px] text-center shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-lg text-green-600">
            <CheckCircle className="h-6 w-6" />
            Xác thực thành công 🎉
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Tài khoản của bạn đã được kích hoạt, vui lòng đăng nhập để tiếp tục.
          </p>
          <Button onClick={onGoSignin} className="w-full">
            Đến trang đăng nhập
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function VerifyFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex h-screen items-center justify-center">
      <Card className="w-[400px] text-center shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-center gap-2 text-lg text-red-600">
            <XCircle className="h-6 w-6" />
            Xác thực thất bại ❌
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Mã xác thực không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.
          </p>
          <Button variant="destructive" onClick={onRetry} className="w-full">
            Thử lại
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
