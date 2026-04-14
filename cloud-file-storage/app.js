// Cloud-Based File Storage System with Version Control
// Simulates cloud storage using localStorage (persistent across sessions)
// Version control: Each upload creates a new version with timestamp/content hash

class CloudFileStore {
    constructor() {
        this.STORAGE_KEY = 'cloudfilestore_files';
        this.selectedFileName = null;
        this.initEventListeners();
        this.loadFiles();
    }

    initEventListeners() {
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileSelect(e));
        document.getElementById('uploadBtn').addEventListener('click', () => this.uploadFile());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadCurrent());
        document.getElementById('revertBtn').addEventListener('click', () => this.revertVersion());
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('uploadStatus').textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            document.getElementById('uploadStatus').className = '';
        }
    }

    async uploadFile() {
        const fileInput = document.getElementById('fileInput');
        const file = fileInput.files[0];
        if (!file) {
            this.showStatus('Please select a file first.', 'error');
            return;
        }

        try {
            const content = await this.readFileAsText(file);
            const timestamp = new Date().toISOString();
            const fileHash = this.simpleHash(content);
            const fileData = {
                name: file.name,
                content: content,
                size: file.size,
                mimeType: file.type || 'text/plain',
                versions: [] // Array of {timestamp, hash, content}
            };

            // Add new version
            fileData.versions.unshift({ timestamp, hash: fileHash, content });

            // Load existing files
            let files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
            files[file.name] = fileData;
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));

            this.showStatus(`✅ Uploaded: ${file.name} (v1)`, 'success');
            fileInput.value = '';
            this.loadFiles();
        } catch (err) {
            this.showStatus('❌ Upload failed: ' + err.message, 'error');
        }
    }

    // Simulate overwriting with version control
    async overwriteFile(fileName) {
        const fileInput = document.getElementById('fileInput');
        const file = fileInput.files[0];
        if (!file || file.name !== fileName) {
            this.showStatus('Select the same file to overwrite.', 'error');
            return;
        }

        try {
            const content = await this.readFileAsText(file);
            const timestamp = new Date().toISOString();
            const fileHash = this.simpleHash(content);

            let files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
            if (files[fileName]) {
                files[fileName].versions.unshift({ timestamp, hash: fileHash, content });
                files[fileName].size = file.size;
                files[fileName].mimeType = file.type || 'text/plain';
            }
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));

            this.showStatus(`✅ Updated: ${fileName} (new version created)`, 'success');
            fileInput.value = '';
            this.loadFiles();
        } catch (err) {
            this.showStatus('❌ Overwrite failed: ' + err.message, 'error');
        }
    }

    loadFiles() {
        const files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        const filesList = document.getElementById('filesList');
        filesList.innerHTML = '';

        Object.keys(files).forEach(fileName => {
            const li = document.createElement('li');
            li.innerHTML = `
                📁 ${fileName} (${files[fileName].size} bytes, ${files[fileName].versions.length} versions)
                <button onclick="app.selectFile('${fileName}')">View Versions</button>
                <button onclick="app.downloadFile('${fileName}')">Download Latest</button>
            `;
            filesList.appendChild(li);
        });
    }

    selectFile(fileName) {
        this.selectedFileName = fileName;
        const files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        const fileData = files[fileName];
        document.getElementById('versionSection').style.display = 'block';

        const versionsList = document.getElementById('versionsList');
        versionsList.innerHTML = '';
        fileData.versions.forEach((version, index) => {
            const li = document.createElement('li');
            li.className = 'version-item';
            li.innerHTML = `v${index + 1} (${new Date(version.timestamp).toLocaleString()})`;
            li.onclick = () => this.selectVersion(fileName, version.hash);
            versionsList.appendChild(li);
        });

        document.getElementById('downloadBtn').disabled = false;
        document.getElementById('revertBtn').disabled = true;
    }

    selectVersion(fileName, versionHash) {
        // Highlight selected version (simple toggle)
        document.querySelectorAll('.version-item').forEach(item => item.style.background = '');
        event.target.style.background = '#63b3ed';
        document.getElementById('revertBtn').disabled = false;
        this.selectedVersionHash = versionHash;
    }

    downloadCurrent() {
        if (!this.selectedFileName) return;
        const files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        const content = files[this.selectedFileName].versions[0].content;
        this.download(content, this.selectedFileName);
    }

    downloadFile(fileName) {
        const files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        const content = files[fileName].versions[0].content;
        this.download(content, fileName);
    }

    revertVersion() {
        if (!this.selectedFileName || !this.selectedVersionHash) return;
        const files = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        const fileData = files[this.selectedFileName];
        const version = fileData.versions.find(v => v.hash === this.selectedVersionHash);
        if (version) {
            fileData.versions.unshift(version); // Move to top as "current"
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));
            this.showStatus(`✅ Reverted to selected version`, 'success');
            this.loadFiles();
            document.getElementById('versionSection').style.display = 'none';
        }
    }

    download(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    showStatus(msg, type) {
        const status = document.getElementById('uploadStatus');
        status.textContent = msg;
        status.className = type;
    }
}

const app = new CloudFileStore();
