'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { UserPreferencesUpdate } from '@/lib/supabase/types';

export async function getUserPreferences() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error) {
      // 如果没有偏好设置记录，创建默认的
      if (error.code === 'PGRST116') {
        const { data: newPrefs, error: insertError } = await supabase
          .from('user_preferences')
          .insert({ user_id: user.id })
          .select()
          .single();
        
        if (insertError) {
          return { success: false, error: insertError.message };
        }
        
        return { success: true, data: newPrefs };
      }
      
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error: any) {
    console.error('Get preferences error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateUserPreferences(preferences: UserPreferencesUpdate) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .update(preferences)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/profile');
    return { success: true, data };
  } catch (error: any) {
    console.error('Update preferences error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateDisplayName(displayName: string) {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase.auth.updateUser({
      data: { display_name: displayName }
    });

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/profile');
    return { success: true };
  } catch (error: any) {
    console.error('Update display name error:', error);
    return { success: false, error: error.message };
  }
}

export async function updatePassword(newPassword: string) {
  try {
    const supabase = await createClient();
    
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Update password error:', error);
    return { success: false, error: error.message };
  }
}

export async function uploadAvatar(formData: FormData) {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('avatar') as File;
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      return { success: false, error: 'File must be an image' };
    }

    // 验证文件大小 (最大 2MB)
    if (file.size > 2 * 1024 * 1024) {
      return { success: false, error: 'File size must be less than 2MB' };
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    // 上传到 Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('user-uploads')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    // 获取公开 URL
    const { data: { publicUrl } } = supabase.storage
      .from('user-uploads')
      .getPublicUrl(filePath);

    // 更新用户元数据
    const { error: updateError } = await supabase.auth.updateUser({
      data: { avatar_url: publicUrl }
    });

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath('/dashboard/profile');
    return { success: true, data: { url: publicUrl } };
  } catch (error: any) {
    console.error('Upload avatar error:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteAccount() {
  try {
    const supabase = await createClient();
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return { success: false, error: 'Unauthorized' };
    }

    // 注意：删除用户需要服务端权限
    // 这里只能删除用户数据，实际删除用户账户需要调用 Supabase Admin API
    // 或者使用 Supabase Dashboard 的用户管理功能

    // 删除用户的所有任务
    const { error: tasksError } = await supabase
      .from('tasks')
      .delete()
      .eq('user_id', user.id);

    if (tasksError) {
      return { success: false, error: tasksError.message };
    }

    // 删除用户偏好设置
    const { error: prefsError } = await supabase
      .from('user_preferences')
      .delete()
      .eq('user_id', user.id);

    if (prefsError) {
      return { success: false, error: prefsError.message };
    }

    // 登出用户
    await supabase.auth.signOut();

    return { 
      success: true, 
      message: '账户数据已清除。如需完全删除账户，请联系管理员。' 
    };
  } catch (error: any) {
    console.error('Delete account error:', error);
    return { success: false, error: error.message };
  }
}
