import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ablituinlykisectzjgg.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFibGl0dWlubHlraXNlY3R6amdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4NTQ4NzEsImV4cCI6MjA4OTQzMDg3MX0.vaJj6IixkBwAY7fy1_LcV4ZgZfMQld-Kcd8SMkFvKho'

export const supabase = createClient(supabaseUrl, supabaseKey)