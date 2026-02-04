import React, { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useUploadSingleMutation } from "@/services/uploadApi";
import { useUpdateProfileMutation } from "@/services/userApi";
import { addNotification } from "@/features/ui/uiSlice";
import { useDispatch } from "react-redux";
import Button from "@/components/common/Button";

interface AvatarUploadProps {
    currentAvatar?: string;
    firstName?: string;
    lastName?: string;
    facebookAvatar?: string;
    onAvatarUpdate: (newAvatarUrl: string) => void;
    size?: "sm" | "md" | "lg" | "xl";
}

const AvatarUpload: React.FC<AvatarUploadProps> = ({
    currentAvatar,
    firstName,
    lastName,
    facebookAvatar,
    onAvatarUpdate,
    size = "lg",
}) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [currentAvatarUrl, setCurrentAvatarUrl] = useState(currentAvatar);

    const [uploadSingle] = useUploadSingleMutation();
    const [updateProfile] = useUpdateProfileMutation();

    // Update local state when currentAvatar prop changes
    React.useEffect(() => {
        setCurrentAvatarUrl(currentAvatar);
    }, [currentAvatar]);

    // Avatar size configurations
    const sizeClasses = {
        sm: "w-12 h-12 text-sm",
        md: "w-16 h-16 text-base",
        lg: "w-24 h-24 text-lg",
        xl: "w-32 h-32 text-xl",
    };

    const iconSizes = {
        sm: "w-3 h-3",
        md: "w-4 h-4",
        lg: "w-5 h-5",
        xl: "w-6 h-6",
    };

    // Generate initials from name
    const getInitials = () => {
        if (!firstName && !lastName) return "U";
        const firstInitial = firstName?.charAt(0)?.toUpperCase() || "";
        const lastInitial = lastName?.charAt(0)?.toUpperCase() || "";
        return `${firstInitial}${lastInitial}`;
    };

    // Handle file selection
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            dispatch(
                addNotification({
                    type: "error",
                    message: "Vui lòng chọn file hình ảnh",
                    duration: 3000,
                })
            );
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            dispatch(
                addNotification({
                    type: "error",
                    message: "Kích thước file không được vượt quá 5MB",
                    duration: 3000,
                })
            );
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreviewUrl(e.target?.result as string);
        };
        reader.readAsDataURL(file);

        // Upload file
        handleUpload(file);
    };

    // Handle file upload
    const handleUpload = async (file: File) => {
        setIsUploading(true);
        try {
            // Upload to server
            const uploadResponse = await uploadSingle({
                type: "users",
                file: file,
            }).unwrap();

            // Update user profile with new avatar URL
            await updateProfile({
                avatar: uploadResponse.data.url,
            }).unwrap();

            // Update local state immediately for instant UI feedback
            setCurrentAvatarUrl(uploadResponse.data.url);

            // Call callback to update parent component
            onAvatarUpdate(uploadResponse.data.url);

            dispatch(
                addNotification({
                    type: "success",
                    message: "Cập nhật avatar thành công",
                    duration: 3000,
                })
            );

            // Clear preview after successful upload
            setPreviewUrl(null);
        } catch (error: any) {
            // Handle upload errors
            let errorMessage = "Lỗi khi upload avatar";

            if (error?.data?.message) {
                errorMessage = error.data.message;
            } else if (error?.message) {
                errorMessage = error.message;
            } else if (error?.status === 401) {
                errorMessage = "Vui lòng đăng nhập để upload avatar";
            } else if (error?.status === 413) {
                errorMessage = "File quá lớn. Vui lòng chọn file nhỏ hơn 5MB";
            } else if (error?.status === 400) {
                errorMessage =
                    "File không hợp lệ. Vui lòng chọn file ảnh (JPG, PNG, GIF, WebP)";
            }

            dispatch(
                addNotification({
                    type: "error",
                    message: errorMessage,
                    duration: 5000,
                })
            );
            setPreviewUrl(null);
        } finally {
            setIsUploading(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // Trigger file input
    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    // Remove avatar
    const handleRemoveAvatar = async () => {
        try {
            await updateProfile({
                avatar: "",
            }).unwrap();

            // Update local state immediately
            setCurrentAvatarUrl("");

            onAvatarUpdate("");

            dispatch(
                addNotification({
                    type: "success",
                    message: "Đã xóa avatar",
                    duration: 3000,
                })
            );
        } catch (error: any) {
            dispatch(
                addNotification({
                    type: "error",
                    message: error.data?.message || "Lỗi khi xóa avatar",
                    duration: 3000,
                })
            );
        }
    };

    // Avatar priority logic
    // 1. Preview (when uploading) - highest priority
    // 2. Current uploaded avatar (from server)
    // 3. Facebook avatar (fallback for social users)
    const displayImage =
        previewUrl ||
        (currentAvatar && currentAvatar.trim() !== ""
            ? currentAvatar
            : facebookAvatar);

    // Debug logging
    console.log("=== AvatarUpload Debug ===");
    console.log("previewUrl:", previewUrl);
    console.log("currentAvatar prop:", currentAvatar);
    console.log(
        "currentAvatar empty check:",
        currentAvatar && currentAvatar.trim() !== ""
    );
    console.log("facebookAvatar prop:", facebookAvatar);
    console.log("Final displayImage:", displayImage);

    // Helper function to construct proper image URL
    const getImageUrl = (imagePath: string) => {
        if (!imagePath) return "";

        // If it's already a full URL, return as is
        if (
            imagePath.startsWith("http://") ||
            imagePath.startsWith("https://")
        ) {
            return imagePath;
        }

        // If it's a relative path, construct full URL
        const baseUrl =
            import.meta.env.VITE_BASE_URL ||
            "https://ecommerce-backend-k-hojkh.sevalla.app";
        // Ensure path starts with /
        const cleanPath = imagePath.startsWith("/")
            ? imagePath
            : `/${imagePath}`;
        return `${baseUrl}${cleanPath}`;
    };

    return (
        <div className="flex flex-col items-center">
            {/* Avatar Display with Modern Design */}
            <div className="relative group">
                {/* Main Avatar Circle */}
                <div
                    className={`${sizeClasses[size]} rounded-full overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-700 dark:to-neutral-800 flex items-center justify-center border-4 border-white dark:border-neutral-800 shadow-lg transition-all duration-300 ${
                        isUploading
                            ? "opacity-70 scale-95"
                            : "group-hover:shadow-xl group-hover:scale-105"
                    }`}
                    style={{
                        boxShadow: isUploading
                            ? "0 8px 25px rgba(0,0,0,0.15)"
                            : "0 10px 40px rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.05)",
                    }}
                >
                    {displayImage ? (
                        <img
                            src={getImageUrl(displayImage)}
                            alt="Avatar"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                            onError={(e) => {
                                console.error(
                                    "Failed to load avatar image:",
                                    getImageUrl(displayImage)
                                );
                                const target = e.target as HTMLImageElement;

                                // If current avatar failed and we have facebook avatar, try facebook
                                if (
                                    displayImage === currentAvatar &&
                                    facebookAvatar
                                ) {
                                    console.log(
                                        "Trying Facebook avatar as fallback:",
                                        facebookAvatar
                                    );
                                    target.src = facebookAvatar;
                                    return;
                                }

                                // Otherwise hide image and show initials
                                target.style.display = "none";
                                const parent = target.parentElement;
                                if (parent) {
                                    const fallbackDiv =
                                        parent.querySelector(
                                            ".avatar-fallback"
                                        );
                                    if (fallbackDiv) {
                                        (
                                            fallbackDiv as HTMLElement
                                        ).style.display = "flex";
                                    }
                                }
                            }}
                        />
                    ) : null}

                    {/* Fallback initials div - always present but hidden when image loads */}
                    <div
                        className={`avatar-fallback w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center ${displayImage ? "absolute inset-0 opacity-0" : ""}`}
                        style={{ display: displayImage ? "none" : "flex" }}
                    >
                        <span
                            className={`font-bold text-white ${sizeClasses[size].split(" ")[2]} tracking-wide`}
                        >
                            {getInitials()}
                        </span>
                    </div>
                </div>

                {/* Upload/Loading Overlay */}
                {isUploading && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-full flex items-center justify-center">
                        <div className="flex flex-col items-center space-y-2">
                            <div className="animate-spin rounded-full h-8 w-8 border-3 border-primary-200 border-t-primary-600"></div>
                            <span className="text-xs font-medium text-primary-600 dark:text-primary-400">
                                Đang tải...
                            </span>
                        </div>
                    </div>
                )}

                {/* Floating Action Button */}
                {!isUploading && (
                    <button
                        onClick={triggerFileInput}
                        className="absolute -bottom-2 -right-2 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-primary-200 dark:focus:ring-primary-800"
                    >
                        <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                            />
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                        </svg>
                    </button>
                )}

                {/* Delete Button (only show when there's an uploaded avatar, not Facebook avatar) */}
                {(currentAvatarUrl || currentAvatar) && !isUploading && (
                    <button
                        onClick={handleRemoveAvatar}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-200 dark:focus:ring-red-800 opacity-0 group-hover:opacity-100"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}
            </div>

            {/* Status Text */}
            <div className="mt-4 text-center">
                {isUploading ? (
                    <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">
                        Đang cập nhật ảnh đại diện...
                    </p>
                ) : (
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {currentAvatarUrl
                            ? "Nhấn vào biểu tượng camera để thay đổi"
                            : "Nhấn vào biểu tượng camera để tải ảnh lên"}
                    </p>
                )}
            </div>

            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
            />
        </div>
    );
};

export default AvatarUpload;
