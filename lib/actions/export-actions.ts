'use server';

import { createClient } from '@/lib/supabase/server';

export async function exportUserData() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  try {
    // Get all user tasks
    const { data: tasks, error: tasksError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (tasksError) {
      return { success: false, error: 'Failed to fetch tasks' };
    }

    // Get user preferences
    const { data: preferences, error: preferencesError } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (preferencesError && preferencesError.code !== 'PGRST116') {
      // PGRST116 = no rows returned
      return { success: false, error: 'Failed to fetch preferences' };
    }

    // Get user sessions
    const { data: sessions, error: sessionsError } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Sessions might not exist if table not created yet, so don't fail on error

    // Compile export data
    const exportData = {
      export_info: {
        exported_at: new Date().toISOString(),
        user_id: user.id,
        email: user.email,
        display_name: user.user_metadata?.display_name,
      },
      user_profile: {
        email: user.email,
        display_name: user.user_metadata?.display_name,
        avatar_url: user.user_metadata?.avatar_url,
        created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at,
      },
      preferences: preferences || null,
      tasks: {
        total_count: tasks?.length || 0,
        data: tasks || [],
        statistics: {
          completed: tasks?.filter(t => t.status === 'completed').length || 0,
          in_progress: tasks?.filter(t => t.status === 'in-progress').length || 0,
          todo: tasks?.filter(t => t.status === 'todo').length || 0,
          high_priority: tasks?.filter(t => t.priority === 'high').length || 0,
          medium_priority: tasks?.filter(t => t.priority === 'medium').length || 0,
          low_priority: tasks?.filter(t => t.priority === 'low').length || 0,
        }
      },
      sessions: {
        total_count: sessions?.length || 0,
        data: sessions || [],
      }
    };

    return { 
      success: true, 
      data: exportData
    };
  } catch (error) {
    console.error('Error exporting data:', error);
    return { success: false, error: 'Failed to export data' };
  }
}

export async function exportTasksOnly() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (tasksError) {
    return { success: false, error: 'Failed to fetch tasks' };
  }

  return { 
    success: true, 
    data: {
      exported_at: new Date().toISOString(),
      total_count: tasks?.length || 0,
      tasks: tasks || [],
    }
  };
}

export async function exportPreferencesOnly() {
  const supabase = await createClient();
  
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: preferences, error: preferencesError } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (preferencesError && preferencesError.code !== 'PGRST116') {
    return { success: false, error: 'Failed to fetch preferences' };
  }

  return { 
    success: true, 
    data: {
      exported_at: new Date().toISOString(),
      preferences: preferences || null,
    }
  };
}
