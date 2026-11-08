import React, { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { User, Upload } from 'lucide-react';
import Spinner from './Spinner';

const AvatarUpload = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [uploading, setUploading] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || null);
    const fileInputRef = useRef(null);

    const handleUpload = async (event) => {
        try {
            setUploading(true);
            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('You must select an image to upload.');
            }

            const file = event.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}-${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            let { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);

            const { error: updateUserError } = await supabase.auth.updateUser({
                data: { avatar_url: publicUrl }
            });
            if (updateUserError) throw updateUserError;

            setAvatarUrl(publicUrl);
            toast({ title: 'Avatar updated successfully!' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error uploading avatar', description: error.message });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="relative">
            <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center overflow-hidden">
                {uploading ? <Spinner /> : avatarUrl ? (
                    <img src={avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
                ) : (
                    <User className="w-12 h-12 text-slate-500" />
                )}
            </div>
            <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700 transition-colors"
                disabled={uploading}
            >
                <Upload className="w-4 h-4" />
            </button>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
            />
        </div>
    );
};

export default AvatarUpload;