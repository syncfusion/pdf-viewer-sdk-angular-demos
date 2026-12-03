import {
    Component,
    OnInit,
    ViewChild,
    ViewEncapsulation,
    AfterViewInit,
    HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
    AnnotationService,
    BookmarkViewService,
    FormDesignerService,
    FormFieldsService,
    LinkAnnotationService,
    MagnificationService,
    NavigationService,
    PageOrganizerService,
    PdfViewerComponent,
    PdfViewerModule,
    PrintService,
    TextSearchService,
    TextSelectionService,
    ThumbnailViewService,
    ToolbarService
} from '@syncfusion/ej2-angular-pdfviewer';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { DialogModule } from '@syncfusion/ej2-angular-popups';
import { TextBoxModule, NumericTextBoxModule, ColorPickerModule } from '@syncfusion/ej2-angular-inputs';
import { ClickEventArgs } from '@syncfusion/ej2-navigations';
import { PdfBitmap, PdfDocument } from '@syncfusion/ej2-pdf';
import { SBActionDescriptionComponent } from '../common/adp.component';
import { SBDescriptionComponent } from '../common/dp.component';

interface PendingButton {
    type: 'text' | 'icon';
    icon?: string;
    text?: string;
    tooltipText?: string;
    styles?: {
        fontSize?: string | number;
        fontColor?: string;
        backgroundColor?: string;
        borderColor?: string;
    };
}

interface CustomToolbarItem {
    id: string;
    type?: string;
    text?: string;
    tooltipText?: string;
    align?: string;
    cssClass?: string;
    prefixIcon?: string;
}

/**
 * Primary Toolbar Customization PDF Viewer controller.
 */
@Component({
    selector: 'control-content',
    templateUrl: 'primary-toolbar-customization.html',
    encapsulation: ViewEncapsulation.None,
    providers: [
        LinkAnnotationService,
        BookmarkViewService,
        MagnificationService,
        ThumbnailViewService,
        ToolbarService,
        NavigationService,
        TextSearchService,
        TextSelectionService,
        PrintService,
        AnnotationService,
        FormFieldsService,
        FormDesignerService,
        PageOrganizerService
    ],
    styleUrls: ['pdfviewer.component.css'],
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        SBActionDescriptionComponent,
        SBDescriptionComponent,
        ButtonModule,
        PdfViewerModule,
        DialogModule,
        TextBoxModule,
        NumericTextBoxModule,
        ColorPickerModule
    ]
})
export class PrimaryToolbarCustomizationComponent implements OnInit, AfterViewInit {
    @ViewChild('pdfviewer')
    public pdfviewerControl!: PdfViewerComponent;

    public document = 'https://cdn.syncfusion.com/content/pdf/pdf-succinctly.pdf';
    public resource = 'https://cdn.syncfusion.com/ej2/24.1.41/dist/ej2-pdfviewer-lib';

    public readonly defaultSelectedToolbarItems: string[] = [
        'OpenOption',
        'PageNavigationTool',
        'MagnificationTool',
        'AnnotationEditTool',
        'SearchOption',
        'PrintOption',
        'DownloadOption'
    ];

    public readonly toolbarItemOptions: { label: string; value: string }[] = [
        { label: 'Open', value: 'OpenOption' },
        { label: 'Previous Page / Next Page / Page Number', value: 'PageNavigationTool' },
        { label: 'Zoom In / Zoom Out', value: 'MagnificationTool' },
        { label: 'Edit Annotation', value: 'AnnotationEditTool' },
        { label: 'Text Search', value: 'SearchOption' },
        { label: 'Print', value: 'PrintOption' },
        { label: 'Download', value: 'DownloadOption' }
    ];

    public readonly apiOptions: { label: string; value: string }[] = [
        { label: 'Lock Annotation', value: 'lockPdf' },
        { label: 'Flatten PDF', value: 'flattenPdf' },
        { label: 'Add Watermark', value: 'addWatermark' }
    ];

    public toolbarSettings: any = {
        showTooltip: true,
        toolbarItems: this.defaultSelectedToolbarItems.slice()
    };

    public readonly availableIcons: string[] = [
        'e-export-pdf',
        'e-header',
        'e-protect-sheet',
        'e-paste-text-only',
        'e-show-hide-panel',
        'e-filter-clear',
        'e-edit',
        'e-comment-show',
        'e-print-layout',
        'e-link-remove',
        'e-break-page',
        'e-bookmark',
        'e-password',
        'e-timeline-today',
        'e-text-alternative',
        'e-more-vertical-1'
    ];

    public selectedToolbarItems: string[] = this.defaultSelectedToolbarItems.slice();
    public customToolItems: CustomToolbarItem[] = [];
    public customButtonMappings: { [key: string]: string } = {};

    public isDropdownOpen = false;
    public itemType = '';
    public pendingButton: PendingButton | null = null;
    public pendingApi = '';
    public selectedIcon = 'e-edit';

    public showTextModal = false;
    public showIconModal = false;
    public textLabel = '';
    public textFontSize: number = 14;
    public textFontColor = '#ffffff';
    public textBgColor = '#0d6efd';
    public textBorderColor = '#000000';
    public popupError = '';
    public isMobile: boolean = typeof window !== 'undefined' ? window.innerWidth < 768 : false;

    public ngOnInit(): void {
        // All initialization is performed in ngAfterViewInit so view children
        // (PdfViewerComponent, DialogComponent) are available.
    }

    public ngAfterViewInit(): void {
        const fileUpload = document.getElementById('fileUpload');
        if (fileUpload) {
            fileUpload.addEventListener('change', (e: Event) => this.onFileChange(e), false);
        }
    }

    @HostListener('window:resize')
    public onResize(): void {
        this.isMobile = window.innerWidth < 768;
    }

    @HostListener('document:click', ['$event'])
    public onDocumentClick(event: Event): void {
        const target = event.target as HTMLElement;
        const wrapper = document.querySelector('.toolbar-dropdown');
        if (wrapper && !wrapper.contains(target)) {
            this.isDropdownOpen = false;
        }
    }

    public toolbarClick(args: ClickEventArgs): void {
        this.handleToolbarClick(args);
    }

    public toggleDropdown(): void {
        this.isDropdownOpen = !this.isDropdownOpen;
    }

    public onToolbarItemChange(value: string): void {
        const index = this.selectedToolbarItems.indexOf(value);
        if (index > -1) {
            this.selectedToolbarItems = this.selectedToolbarItems.filter((v) => v !== value);
        } else {
            this.selectedToolbarItems = [...this.selectedToolbarItems, value];
        }
    }

    public onSelectAllChange(event: Event): void {
        const checked = (event.target as HTMLInputElement).checked;
        if (checked) {
            this.selectedToolbarItems = this.toolbarItemOptions.map((o) => o.value);
        } else {
            this.selectedToolbarItems = [];
        }
    }

    public updatePrimaryToolbar(): void {
        if (!this.pdfviewerControl) {
            return;
        }
        this.pdfviewerControl.toolbarSettings = {
            showTooltip: true,
            toolbarItems: [...this.customToolItems, ...this.selectedToolbarItems] as any
        };
        if (typeof (this.pdfviewerControl as any).dataBind === 'function') {
            this.pdfviewerControl.dataBind();
        } else if (typeof (this.pdfviewerControl as any).refresh === 'function') {
            (this.pdfviewerControl as any).refresh();
        }
    }

    public onItemTypeChange(event: Event): void {
        const value = (event.target as HTMLSelectElement).value;
        const previousType = this.itemType;
        this.itemType = value;
        if (value !== previousType) {
            this.pendingButton = null;
        }
    }

    public onApiChange(event: Event): void {
        this.pendingApi = (event.target as HTMLSelectElement).value;
    }

    public openTextModal(): void {
        this.resetTextModalState();
        this.showTextModal = true;
    }

    public closeTextModal(): void {
        this.showTextModal = false;
        this.resetTextModalState();
    }

    public openIconModal(): void {
        this.popupError = '';
        this.showIconModal = true;
    }

    public closeIconModal(): void {
        this.showIconModal = false;
        this.popupError = '';
    }

    public resetTextModalState(): void {
        this.textLabel = '';
        this.textFontSize = 14;
        this.textFontColor = '#ffffff';
        this.textBgColor = '#0d6efd';
        this.textBorderColor = '#000000';
        this.popupError = '';
    }

    public onTextLabelInput(event: { value?: any } | Event): void {
        const value = (event as { value?: any }).value !== undefined
            ? (event as { value?: any }).value
            : ((event as Event).target as HTMLInputElement).value;
        this.textLabel = value !== undefined && value !== null ? String(value) : '';
        if (this.popupError) {
            this.popupError = '';
        }
    }

    public onTextLabelChange(event: { value?: any } | Event): void {
        const value = (event as { value?: any }).value !== undefined
            ? (event as { value?: any }).value
            : ((event as Event).target as HTMLInputElement).value;
        this.textLabel = value !== undefined && value !== null ? String(value) : '';
        if (this.popupError) {
            this.popupError = '';
        }
    }

    public onTextLabelKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            event.preventDefault();
            this.createPendingTextButton();
        }
    }

    public onFontSizeChange(value: any): void {
        const nextValue = value && typeof value === 'object' && 'value' in value ? value.value : value;
        const next = Math.max(8, Number(nextValue) || 14);
        this.textFontSize = next;
    }

    // Supports Syncfusion InputChangeEventArgs ({value}) and native DOM change events.
    public onColorChange(
        kind: 'fontColor' | 'bgColor' | 'borderColor',
        args: { value?: any } | Event
    ): void {
        let nextValue = '';
        const sfArgs = args as { value?: any };
        if (sfArgs && (sfArgs as any).value !== undefined && (sfArgs as any).value !== null) {
            const raw = (sfArgs as any).value;
            nextValue = raw && (raw as any).hex ? String((raw as any).hex) : String(raw);
        } else if ((args as Event).target) {
            nextValue = ((args as Event).target as HTMLInputElement).value;
        }
        if (kind === 'fontColor') {
            this.textFontColor = nextValue;
        } else if (kind === 'bgColor') {
            this.textBgColor = nextValue;
        } else {
            this.textBorderColor = nextValue;
        }
    }

    public createPendingTextButton(): void {
        // Read live DOM value as a fallback (covers cases where Angular hasn't
        // pushed the latest keystroke yet, mirroring the React sample's defensive read).
        const liveInput = document.getElementById('buttonNameInput') as HTMLInputElement | null;
        const liveLabel = ((liveInput && liveInput.value) || this.textLabel || '').trim();
        if (liveLabel !== this.textLabel) {
            this.textLabel = liveLabel;
        }
        if (!liveLabel) {
            this.popupError = 'Please enter Button Name.';
            return;
        }
        this.popupError = '';
        this.pendingButton = {
            type: 'text',
            text: liveLabel,
            styles: {
                fontSize: this.textFontSize,
                fontColor: this.textFontColor,
                backgroundColor: this.textBgColor,
                borderColor: this.textBorderColor
            }
        };
        this.showTextModal = false;
        this.resetTextModalState();
    }

    public handleIconClick(iconClass: string): void {
        this.selectedIcon = iconClass;
        this.pendingButton = { type: 'icon', icon: iconClass };
    }

    public createPendingIconButton(): void {
        if (!this.selectedIcon) {
            this.popupError = 'Please select an icon.';
            return;
        }
        this.popupError = '';
        this.pendingButton = { type: 'icon', icon: this.selectedIcon };
        this.showIconModal = false;
    }

    public clearForm(): void {
        this.itemType = '';
        this.pendingButton = null;
        this.pendingApi = '';
        this.selectedIcon = 'e-edit';
        this.popupError = '';
        this.showTextModal = false;
        this.showIconModal = false;
    }

    public addToolbarButton(): void {
        const type = this.itemType;
        const apiDropdownValue = this.pendingApi;

        let workingButton: PendingButton | null = this.pendingButton;
        if (type === 'icon') {
            if (!workingButton || workingButton.type !== 'icon') {
                workingButton = { type: 'icon', icon: this.selectedIcon };
            } else {
                workingButton = { ...workingButton, icon: this.selectedIcon };
            }
        }

        const noButton = !workingButton;
        const noApi = !apiDropdownValue;

        if (noButton && noApi) {
            this.showNotification(
                'Please complete the following:\n\n\u2022 Create or Select a Button\n\u2022 Select an API Action'
            );
            return;
        }
        if (noButton) {
            this.showNotification('Please create a button before adding.');
            return;
        }
        if (type === 'icon' && (!workingButton || !workingButton.icon)) {
            this.showNotification('Please select an icon.');
            return;
        }
        if (type === 'text' && (!workingButton || !workingButton.text)) {
            this.showNotification('Please create a text button.');
            return;
        }
        if (noApi) {
            this.showNotification('Please select an API Action.');
            return;
        }

        const button = workingButton as PendingButton;
        const apiOption = this.apiOptions.find((opt) => opt.value === apiDropdownValue);
        const apiLabel = apiOption ? apiOption.label : '';
        const newMappings: { [key: string]: string } = { ...this.customButtonMappings };

        let newItem: CustomToolbarItem;
        if (button.type === 'text') {
            const uniqueId = this.generateUniqueId('customButton');
            const styles = button.styles || {};
            newItem = {
                id: uniqueId,
                type: 'text',
                text: button.text,
                tooltipText: apiLabel,
                cssClass: uniqueId,
                align: 'right'
            };
            const css =
                '.' + uniqueId + '{' +
                'background:' + (styles.backgroundColor || '#0d6efd') + ';' +
                'color:' + (styles.fontColor || '#ffffff') + ';' +
                'font-size:' + (styles.fontSize || 14) + 'px;' +
                'border:1px solid ' + (styles.borderColor || '#000000') + ';' +
                '}';
            this.injectStyleTag(css);
        } else {
            const uniqueId = this.generateUniqueId('iconButton');
            const iconClass = button.icon || '';
            const prefixIcon = iconClass.indexOf('e-icons ') === 0 ? iconClass : 'e-icons ' + iconClass;
            newItem = {
                id: uniqueId,
                prefixIcon: prefixIcon,
                tooltipText: apiLabel,
                align: 'right'
            };
        }

        newMappings[newItem.id] = apiDropdownValue;
        this.customToolItems = [...this.customToolItems, newItem];
        this.customButtonMappings = newMappings;
        this.pendingButton = null;
        this.pendingApi = '';
        this.updatePrimaryToolbar();
        this.showNotification('Custom toolbar button added successfully.');
    }

    public generateUniqueId(prefix: string): string {
        return prefix + '_' + (this.customToolItems.length + 1) + '_' + Date.now();
    }

    public injectStyleTag(css: string): void {
        const styleTag = document.createElement('style');
        styleTag.innerHTML = css;
        document.head.appendChild(styleTag);
    }

    public showNotification(message: string): void {
        const viewer: any = this.pdfviewerControl;
        if (viewer && typeof viewer.showNotificationPopup === 'function') {
            viewer.showNotificationPopup(message);
        } else {
            alert(message);
        }
    }

    public handleToolbarClick(args: ClickEventArgs): void {
        if (!args || !args.item || !(args.item as any).id) {
            return;
        }
        const mapped = this.customButtonMappings[(args.item as any).id];
        if (mapped && typeof this.apiMap[mapped] === 'function') {
            try {
                this.apiMap[mapped]();
            } catch {
                // Silently fail to prevent unmapped items from breaking the viewer.
            }
        }
    }

    public onFileChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        const uploadedFiles = target.files;
        if (uploadedFiles && uploadedFiles[0]) {
            const uploadedFile = uploadedFiles[0];
            const reader = new FileReader();
            reader.readAsDataURL(uploadedFile);
            reader.onload = (e: ProgressEvent<FileReader>) => {
                if (!e.target || !e.target.result) {
                    return;
                }
                if (this.pdfviewerControl) {
                    this.pdfviewerControl.load(e.target.result as string, '');
                    (this.pdfviewerControl as any).downloadFileName = uploadedFile.name;
                }
            };
        }
    }

    public apiMap: { [key: string]: () => void } = {
        lockPdf: () => {
            const viewer = this.pdfviewerControl;
            if (!viewer) {
                return;
            }
            (viewer as any).annotationSettings = {
                isLock: true,
                allowedInteractions: ['None']
            };
            const annotations = (viewer as any).annotationCollection;
            if (annotations && typeof annotations.forEach === 'function') {
                annotations.forEach((annotation: any) => {
                    annotation.annotationSettings = { isLock: true };
                    if (viewer.annotation && typeof viewer.annotation.editAnnotation === 'function') {
                        viewer.annotation.editAnnotation(annotation);
                    }
                });
            }
            if ((viewer as any).formFieldCollections && typeof (viewer as any).formFieldCollections.forEach === 'function') {
                (viewer as any).formFieldCollections.forEach((field: any) => {
                    if ((viewer as any).formDesignerModule && typeof (viewer as any).formDesignerModule.updateFormField === 'function') {
                        (viewer as any).formDesignerModule.updateFormField(field, { isReadOnly: true });
                    }
                });
            }
            (viewer as any).isFormDesignerToolbarVisible = false;
            if ((viewer as any).toolbarModule && typeof (viewer as any).toolbarModule.showAnnotationToolbar === 'function') {
                (viewer as any).toolbarModule.showAnnotationToolbar(false);
            }
        },
        flattenPdf: () => {
            const viewer = this.pdfviewerControl;
            if (!viewer) {
                return;
            }
            const viewerWithSave: any = viewer;
            if (typeof viewerWithSave.saveAsBlob !== 'function') {
                return;
            }
            viewerWithSave.saveAsBlob().then((value: any) => {
                const reader = new FileReader();
                reader.readAsDataURL(value);
                reader.onload = () => {
                    const base64data: string = reader.result as string;
                    const docAny: any = new (PdfDocument as any)(base64data.split(',')[1]);
                    docAny.flatten = true;
                    const flattened = docAny.save();
                    docAny.destroy();
                    viewerWithSave.load(flattened);
                };
            });
        },
        addWatermark: () => {
            const viewer = this.pdfviewerControl;
            if (!viewer) {
                return;
            }
            const viewerWithSave: any = viewer;
            if (typeof viewerWithSave.saveAsBlob !== 'function') {
                return;
            }
            viewerWithSave.saveAsBlob().then((value: any) => {
                const reader = new FileReader();
                reader.readAsDataURL(value);
                reader.onload = () => {
                    try {
                        const base64data: string = reader.result as string;
                        const loadedDocument: any = new (PdfDocument as any)(base64data.split(',')[1]);
                        const watermarkLabel =
                            (viewerWithSave && viewerWithSave.fileName)
                                ? viewerWithSave.fileName.replace(/\.pdf$/i, '')
                                : 'CONFIDENTIAL';

                        const firstPage: any = loadedDocument.getPage(0);
                        if (!firstPage || !firstPage.size) {
                            loadedDocument.destroy();
                            return;
                        }
                        const imageDataUrl = this.createTileImageDataUrl(watermarkLabel, {
                            width: firstPage.size.width,
                            height: firstPage.size.height
                        });
                        const base64Image = imageDataUrl.split(',')[1];
                        if (!base64Image) {
                            loadedDocument.destroy();
                            return;
                        }
                        const bitmap: any = new (PdfBitmap as any)(base64Image);
                        for (let i = 0; i < loadedDocument.pageCount; i++) {
                            const page = loadedDocument.getPage(i);
                            const pageGraphics = page.graphics;
                            if (pageGraphics && typeof pageGraphics.setTransparency === 'function') {
                                const state = pageGraphics.save();
                                pageGraphics.setTransparency(0.3);
                                pageGraphics.drawImage(bitmap, {
                                    x: 0,
                                    y: 0,
                                    width: page.size.width,
                                    height: page.size.height
                                });
                                pageGraphics.restore(state);
                            }
                        }
                        const watermarked = loadedDocument.save();
                        loadedDocument.destroy();
                        viewerWithSave.load(watermarked);
                    } catch {
                        // Fail silently if watermark API issues occur.
                    }
                };
            });
        }
    };

    public createTileImageDataUrl(label: string, pageSize: { width: number; height: number }): string {
        const canvas = document.createElement('canvas');
        canvas.width = pageSize.width;
        canvas.height = pageSize.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return canvas.toDataURL();
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const text = label || 'CONFIDENTIAL';
        const fontSize = Math.min(canvas.width, canvas.height) * 0.06;
        ctx.font = 'bold ' + fontSize + 'px Arial';
        ctx.fillStyle = 'rgba(255, 0, 0, 1)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.3;
        const textWidth = ctx.measureText(text).width;
        const textHeight = fontSize;
        const padding = Math.min(canvas.width, canvas.height) * 0.1;
        const spacingX = textWidth + padding;
        const spacingY = textHeight + padding;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 4);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
        for (let y = -canvas.height; y < canvas.height * 2; y += spacingY) {
            for (let x = -canvas.width; x < canvas.width * 2; x += spacingX) {
                ctx.fillText(text, x, y);
            }
        }
        return canvas.toDataURL();
    }
}