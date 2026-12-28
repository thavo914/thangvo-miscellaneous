# Use official lightweight Node.js LTS image
FROM node:24-alpine

# Set working directory
WORKDIR /app

# Copy package specifications
COPY package.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy application files
COPY server.js markdown.js gemini.js transcript-lesson.js study.js study-notes.js study-deck.js study-format.js card-validation.js learning.js ./
COPY migrations/ ./migrations/
COPY english/ ./english/
COPY running/ ./running/

# Expose server port
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
