#!/bin/bash
# Copy static assets to dist/public after build
echo "Copying static assets..."
cp -v public/power-of-attorney-template.pdf dist/public/power-of-attorney-template.pdf 2>/dev/null || echo "PDF already in dist/public or source not found"
echo "Static assets copied!"
