import { AfterViewInit, Component, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploaderComponent } from '@syncfusion/ej2-angular-inputs';
import { PdfComparerModule, TextComparisonOptions } from '@syncfusion/ej2-angular-pdfviewer';
import { SBDescriptionComponent } from '../common/dp.component';
import { SBActionDescriptionComponent } from '../common/adp.component';

/**
 * Semantic Text Comparison Component
 */
@Component({
    selector: 'control-content',
    templateUrl: 'semantic-text-comparison.html',
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [
        SBActionDescriptionComponent,
        SBDescriptionComponent,
        CommonModule,
        PdfComparerModule,
        UploaderComponent,
    ],
})
export class SemanticTextComparisonComponent implements AfterViewInit, OnDestroy {
    @ViewChild('originalUploader', { static: false }) originalUploader!: UploaderComponent;
    @ViewChild('modifiedUploader', { static: false }) modifiedUploader!: UploaderComponent;
    @ViewChild('pdfComparer', { static: false }) pdfComparer: any;
    private readonly DEFAULT_ORIGINAL_DOC = 'https://cdn.syncfusion.com/content/pdf/original-document.pdf';
    private readonly DEFAULT_MODIFIED_DOC = 'https://cdn.syncfusion.com/content/pdf/modified-document.pdf';
    public readonly resourceUrl = 'https://cdn.syncfusion.com/ej2/34.2.4/dist/ej2-pdfviewer-lib';
    private readonly SAMPLE_ROUTE = '/pdfviewer/semantic-text-comparison.html';
    private originalFile: File | null = null;
    private modifiedFile: File | null = null;
    public originalDocumentPath: string = this.DEFAULT_ORIGINAL_DOC;
    public modifiedDocumentPath: string = this.DEFAULT_MODIFIED_DOC;
    public originalFilePath: string = this.DEFAULT_ORIGINAL_DOC;
    public modifiedFilePath: string = this.DEFAULT_MODIFIED_DOC;
    comparisonOptions: TextComparisonOptions = {
        beforeColor: '#FF0000',
        afterColor: '#00FF00',
        beforeColorOpacity: 0.4,
        afterColorOpacity: 0.4,
        enableHighlights: true
    } as TextComparisonOptions;
    canCompare = false;
    originalFileName = 'Supported document: PDF';
    modifiedFileName = 'Supported document: PDF';
    showOriginalRemoveBtn = false;
    showModifiedRemoveBtn = false;
    showUploadersOnMobile = false;
    private readonly onBeforeUnload = (): void => {
        this.destroyed();
    };
    private readonly onHashChange = (): void => {
        if (window.location.hash.indexOf(this.SAMPLE_ROUTE) === -1) {
            this.destroyed();
        }
    };
    ngAfterViewInit(): void {
        window.addEventListener('beforeunload', this.onBeforeUnload, { once: true });
        window.addEventListener('hashchange', this.onHashChange);
    }
    ngOnDestroy(): void {
        this.destroyed();
    }
    private updateCompareButton(): void {
        this.canCompare = !!(this.originalFile && this.modifiedFile);
    }
    onFileChange(args: any, isOriginal: boolean): void {
        const fileData = args && args.filesData && args.filesData[0];
        const file: File | null = fileData ? (fileData.rawFile as File) : null;
        if (!file) {
            return;
        }
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            alert('Please select a valid PDF file.');
            if (isOriginal) {
                this.originalUploader?.clearAll();
            } else {
                this.modifiedUploader?.clearAll();
            }
            return;
        }
        const fileUrl: string = URL.createObjectURL(file);
        if (isOriginal) {
            this.revokeOriginalFilePath();
            this.originalFile = file;
            this.originalFilePath = fileUrl;
        } else {
            this.revokeModifiedFilePath();
            this.modifiedFile = file;
            this.modifiedFilePath = fileUrl;
        }
        this.refreshFileRow(isOriginal);
        this.updateCompareButton();
    }
    private refreshFileRow(isOriginal: boolean): void {
        const file: File | null = isOriginal ? this.originalFile : this.modifiedFile;
        const fileName = file ? `${file.name} (${Math.round(file.size / 1024)} KB)` : 'Supported document: PDF';
        if (isOriginal) {
            this.originalFileName = fileName;
            this.showOriginalRemoveBtn = !!file;
        } else {
            this.modifiedFileName = fileName;
            this.showModifiedRemoveBtn = !!file;
        }
    }
    removeFile(isOriginal: boolean): void {
        if (isOriginal) {
            this.revokeOriginalFilePath();
            this.originalFile = null;
            this.originalFilePath = this.DEFAULT_ORIGINAL_DOC;
            this.originalUploader?.clearAll();
        } else {
            this.revokeModifiedFilePath();
            this.modifiedFile = null;
            this.modifiedFilePath = this.DEFAULT_MODIFIED_DOC;
            this.modifiedUploader?.clearAll();
        }
        this.refreshFileRow(isOriginal);
        this.updateCompareButton();
    }
    handleCompare(): void {
        if (!this.originalFile || !this.modifiedFile) {
            alert('Please select both Original and Modified PDF files before comparing.');
            return;
        }
        try {
            this.setUploadersVisibility(false);
            this.pdfComparer?.compare?.(this.originalFilePath, this.modifiedFilePath);
        } catch (error) {
            console.error('Error comparing documents:', error);
            alert('Error comparing the PDF documents. Please try again.');
        }
    }
    onOriginalFileButtonClick(): void {
        this.openUploader(this.originalUploader);
    }
    onModifiedFileButtonClick(): void {
        this.openUploader(this.modifiedUploader);
    }
    private openUploader(uploader: UploaderComponent | null): void {
        if (!uploader || !uploader.element) {
            return;
        }
        const browseButton = uploader.element
            .closest('.e-file-select-wrap')
            ?.querySelector('button') as HTMLButtonElement | null;
        if (browseButton) {
            browseButton.click();
        } else {
            uploader.element.click();
        }
    }
    onMobileUploadClick(): void {
        this.setUploadersVisibility(true);
    }
    onMobileCloseClick(): void {
        this.setUploadersVisibility(false);
    }
    private setUploadersVisibility(show: boolean): void {
        this.showUploadersOnMobile = show;
    }
    private revokeOriginalFilePath(): void {
        if (this.originalFilePath !== this.DEFAULT_ORIGINAL_DOC) {
            URL.revokeObjectURL(this.originalFilePath);
        }
    }
    private revokeModifiedFilePath(): void {
        if (this.modifiedFilePath !== this.DEFAULT_MODIFIED_DOC) {
            URL.revokeObjectURL(this.modifiedFilePath);
        }
    }
    private destroyed(): void {
        this.revokeOriginalFilePath();
        this.revokeModifiedFilePath();
        if (this.pdfComparer) {
            try {
                this.pdfComparer.destroy?.();
            } catch (error) {
                console.warn('Error destroying PdfComparer:', error);
            }
            this.pdfComparer = null;
        }
        if (this.originalUploader) {
            try {
                this.originalUploader.destroy();
            } catch (error) {
                // noop
            }
        }
        if (this.modifiedUploader) {
            try {
                this.modifiedUploader.destroy();
            } catch (error) {
                // noop
            }
        }
        window.removeEventListener('beforeunload', this.onBeforeUnload);
        window.removeEventListener('hashchange', this.onHashChange);
    }
}
