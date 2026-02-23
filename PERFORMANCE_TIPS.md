# Performance Tips for Development

## 🚀 Quick Fixes for Slow Loading

### If your app loads slow in regular browser but fast in private/incognito mode:

1. **Clear Browser Cache**
   - Press `Ctrl + Shift + Delete`
   - Select "Cached images and files"
   - Clear all time
   - Restart browser

2. **Hard Refresh**
   - Press `Ctrl + Shift + R` (Windows/Linux)
   - Press `Cmd + Shift + R` (Mac)

3. **Disable Browser Extensions Temporarily**
   - React DevTools can slow down development significantly
   - Redux DevTools
   - Other debugging extensions
   - Right-click extension → "Manage" → Toggle off

4. **Clear Vite Cache**
   ```bash
   # Delete node_modules/.vite folder
   rm -rf node_modules/.vite
   
   # Or on Windows
   rmdir /s /q node_modules\.vite
   
   # Then restart dev server
   npm run dev
   ```

5. **Clear Browser Local Storage**
   - Open DevTools (F12)
   - Go to Application tab
   - Clear "Local Storage" and "Session Storage"
   - Refresh page

## ⚡ Optimizations Already Applied

### Vite Configuration
- ✅ Fast React Refresh enabled
- ✅ Optimized HMR (Hot Module Replacement)
- ✅ Pre-bundled dependencies
- ✅ Reduced file watching overhead
- ✅ Code splitting with manual chunks

### React Configuration
- ✅ StrictMode enabled (only in dev)
- ✅ Memoized Context values
- ✅ Optimized re-renders
- ✅ Console logs conditionally disabled

### Firebase/Auth
- ✅ Auth state persistence
- ✅ Cached profile data in localStorage
- ✅ Optimized auth listeners

## 🔧 Additional Performance Tips

### 1. **Use Production Mode for Testing**
```bash
npm run build
npm run preview
```
This tests your app in production mode without dev overhead.

### 2. **Reduce Console Output**
- Console logs are expensive
- Already optimized to only log in dev mode
- Consider removing AuthDebugger component in production

### 3. **Monitor Bundle Size**
```bash
# Build and check bundle size
npm run build

# The output shows chunk sizes
# Keep main chunks under 500KB
```

### 4. **Disable React DevTools in Production**
React automatically disables dev tools when built for production.

### 5. **Use Lazy Loading**
Already implemented for pages! Keep adding lazy imports:
```javascript
const MyComponent = lazy(() => import('./MyComponent'));
```

## 🐛 Debugging Slow Performance

### Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Reload page
4. Look for:
   - Large files (> 1MB)
   - Many requests (> 50)
   - Slow requests (> 1 second)

### Check Performance Tab
1. Open DevTools (F12)
2. Go to Performance tab
3. Click Record
4. Interact with slow part
5. Stop recording
6. Look for:
   - Long tasks (> 50ms)
   - Layout thrashing
   - Memory leaks

### Check React DevTools Profiler
1. Install React DevTools extension
2. Open DevTools → Profiler tab
3. Click Record
4. Interact with app
5. Stop and analyze:
   - Component render times
   - Unnecessary re-renders
   - Expensive operations

## 📊 Common Issues & Solutions

### Issue: Slow initial load
**Solution**: Already optimized with code splitting and lazy loading

### Issue: Slow navigation between pages
**Solution**: Pre-load critical data, use React Query for caching

### Issue: Slow form inputs
**Solution**: Debounce input handlers, use controlled components wisely

### Issue: Firebase queries slow
**Solution**: 
- Add indexes in Firestore
- Use pagination
- Cache query results
- Limit query results

### Issue: Images loading slow
**Solution**: 
- Optimize images before upload
- Use WebP format
- Add lazy loading
- Use placeholder images

## 🎯 Best Practices

1. **Keep Components Small** - Max 300 lines
2. **Memoize Expensive Calculations** - Use useMemo
3. **Memoize Event Handlers** - Use useCallback
4. **Avoid Inline Functions in JSX** - Define outside render
5. **Use React.memo for Heavy Components** - Prevent unnecessary re-renders
6. **Batch State Updates** - Use useReducer for complex state
7. **Virtualize Long Lists** - Use react-window or react-virtual

## 🔄 After Making Changes

Always test performance:
1. Clear cache
2. Hard refresh
3. Test in incognito mode
4. Check Network tab
5. Monitor memory usage

---

**Last Updated**: February 18, 2026
**Optimizations Applied**: Vite config, React StrictMode, Auth memoization, Console logs
